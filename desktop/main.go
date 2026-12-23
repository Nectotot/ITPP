package main

import (
	"embed"
	"fmt"
	"io/fs"
	"net"
	"net/http"
	"os"
	"os/exec"
	"path/filepath"
	"time"
)

//go:embed all:dist
var embeddedDist embed.FS

func findBrowser() string {
	programFiles := os.Getenv("ProgramFiles")
	programFilesX86 := os.Getenv("ProgramFiles(x86)")
	localAppData := os.Getenv("LOCALAPPDATA")

	candidates := []string{
		filepath.Join(programFiles, "Google", "Chrome", "Application", "chrome.exe"),
		filepath.Join(programFilesX86, "Google", "Chrome", "Application", "chrome.exe"),
		filepath.Join(localAppData, "Google", "Chrome", "Application", "chrome.exe"),
		filepath.Join(programFilesX86, "Microsoft", "Edge", "Application", "msedge.exe"),
		filepath.Join(programFiles, "Microsoft", "Edge", "Application", "msedge.exe"),
		filepath.Join(localAppData, "Microsoft", "Edge", "Application", "msedge.exe"),
	}

	for _, p := range candidates {
		if p != "" {
			if _, err := os.Stat(p); err == nil {
				return p
			}
		}
	}

	for _, name := range []string{"chrome.exe", "msedge.exe"} {
		if p, err := exec.LookPath(name); err == nil {
			return p
		}
	}
	return ""
}

func startServer() (string, *http.Server, error) {
	sub, err := fs.Sub(embeddedDist, "dist")
	if err != nil {
		return "", nil, err
	}
	fileServer := http.FileServer(http.FS(sub))

	handler := http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		path := r.URL.Path
		if path == "/" {
			fileServer.ServeHTTP(w, r)
			return
		}
		cleanPath := path[1:]
		if _, statErr := fs.Stat(sub, cleanPath); statErr == nil {
			fileServer.ServeHTTP(w, r)
			return
		}
		r2 := r.Clone(r.Context())
		r2.URL.Path = "/"
		fileServer.ServeHTTP(w, r2)
	})

	ln, err := net.Listen("tcp", "127.0.0.1:18432")
	if err != nil {
		ln, err = net.Listen("tcp", "127.0.0.1:0")
		if err != nil {
			return "", nil, err
		}
	}

	srv := &http.Server{Handler: handler}
	go func() {
		_ = srv.Serve(ln)
	}()

	url := fmt.Sprintf("http://%s/", ln.Addr().String())
	return url, srv, nil
}

func main() {
	url, srv, err := startServer()
	if err != nil {
		os.Exit(1)
	}
	defer srv.Close()

	browser := findBrowser()
	if browser != "" {
		baseDir := os.Getenv("LOCALAPPDATA")
		if baseDir == "" {
			baseDir = os.TempDir()
		}
		profileDir := filepath.Join(baseDir, "UchetPK", "profile")
		_ = os.MkdirAll(profileDir, 0o755)

		cmd := exec.Command(
			browser,
			"--app="+url,
			"--user-data-dir="+profileDir,
			"--window-size=1360,840",
			"--no-first-run",
			"--no-default-browser-check",
		)
		if startErr := cmd.Start(); startErr == nil {
			_ = cmd.Wait()
			return
		}
	}

	// Fallback: open in default system browser
	_ = exec.Command("rundll32", "url.dll,FileProtocolHandler", url).Start()
	for {
		time.Sleep(10 * time.Minute)
	}
}
