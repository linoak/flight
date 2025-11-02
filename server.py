# 簡單的本地伺服器腳本
import http.server
import socketserver
import os
import webbrowser
from urllib.parse import urlparse

class CORSHTTPRequestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        super().end_headers()
    
    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

def start_server(port=8000):
    """啟動本地伺服器"""
    
    # 確保在正確的目錄中
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    # 創建伺服器
    with socketserver.TCPServer(("", port), CORSHTTPRequestHandler) as httpd:
        print(f"🚀 本地伺服器已啟動")
        print(f"📱 在手機上訪問: http://[您的IP地址]:{port}")
        print(f"💻 在電腦上訪問: http://localhost:{port}")
        print(f"⏹️  按 Ctrl+C 停止伺服器")
        print("=" * 50)
        
        try:
            # 自動開啟瀏覽器
            webbrowser.open(f'http://localhost:{port}')
            
            # 啟動伺服器
            httpd.serve_forever()
            
        except KeyboardInterrupt:
            print("\n🛑 伺服器已停止")
        except Exception as e:
            print(f"❌ 啟動伺服器時發生錯誤: {e}")

def get_local_ip():
    """獲取本地IP地址"""
    import socket
    try:
        # 連接到外部地址來獲取本地IP
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except:
        return "127.0.0.1"

if __name__ == "__main__":
    print("🔦 手電筒 PWA 本地伺服器")
    print("=" * 40)
    
    # 檢查必要文件
    required_files = ['index.html', 'styles.css', 'app.js', 'manifest.json', 'sw.js']
    missing_files = []
    
    for file in required_files:
        if not os.path.exists(file):
            missing_files.append(file)
    
    if missing_files:
        print("❌ 缺少必要文件:")
        for file in missing_files:
            print(f"   - {file}")
        exit(1)
    
    print("✅ 所有必要文件都存在")
    
    # 獲取本地IP
    local_ip = get_local_ip()
    
    # 啟動伺服器
    start_server()
