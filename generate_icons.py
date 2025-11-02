# 圖標生成腳本
# 這個腳本可以將 SVG 圖標轉換為不同尺寸的 PNG 圖標

import os
import subprocess
import sys

def generate_icons():
    """生成不同尺寸的 PNG 圖標"""
    
    # 需要生成的圖標尺寸
    sizes = [72, 96, 128, 144, 152, 192, 384, 512]
    
    # 檢查是否安裝了 ImageMagick
    try:
        subprocess.run(['magick', '--version'], capture_output=True, check=True)
        print("✅ ImageMagick 已安裝")
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("❌ 請先安裝 ImageMagick")
        print("下載地址: https://imagemagick.org/script/download.php")
        return
    
    # 檢查 SVG 文件是否存在
    svg_path = "icons/icon.svg"
    if not os.path.exists(svg_path):
        print(f"❌ SVG 文件不存在: {svg_path}")
        return
    
    print("🔄 開始生成圖標...")
    
    for size in sizes:
        output_path = f"icons/icon-{size}x{size}.png"
        
        try:
            # 使用 ImageMagick 轉換 SVG 為 PNG
            cmd = [
                'magick', 'convert',
                svg_path,
                '-resize', f'{size}x{size}',
                '-background', 'transparent',
                output_path
            ]
            
            subprocess.run(cmd, check=True)
            print(f"✅ 生成圖標: {output_path}")
            
        except subprocess.CalledProcessError as e:
            print(f"❌ 生成圖標失敗 {size}x{size}: {e}")
    
    print("🎉 圖標生成完成！")

def create_placeholder_icons():
    """創建佔位符圖標（如果沒有 ImageMagick）"""
    
    sizes = [72, 96, 128, 144, 152, 192, 384, 512]
    
    print("📝 創建佔位符圖標...")
    
    for size in sizes:
        output_path = f"icons/icon-{size}x{size}.png"
        
        # 創建一個簡單的佔位符 PNG（1x1 像素的透明圖片）
        placeholder_content = b'\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01\x08\x06\x00\x00\x00\x1f\x15\xc4\x89\x00\x00\x00\nIDATx\x9cc\x00\x00\x00\x02\x00\x01\xe5\x27\xde\xfc\x00\x00\x00\x00IEND\xaeB`\x82'
        
        with open(output_path, 'wb') as f:
            f.write(placeholder_content)
        
        print(f"📄 創建佔位符: {output_path}")
    
    print("⚠️  請使用 ImageMagick 生成真實的圖標")

if __name__ == "__main__":
    print("🔦 手電筒 PWA 圖標生成器")
    print("=" * 40)
    
    # 創建 icons 目錄
    os.makedirs("icons", exist_ok=True)
    
    # 嘗試生成真實圖標，如果失敗則創建佔位符
    try:
        generate_icons()
    except Exception as e:
        print(f"❌ 生成圖標時發生錯誤: {e}")
        create_placeholder_icons()
    
    print("\n📋 下一步:")
    print("1. 將所有文件上傳到 HTTPS 伺服器")
    print("2. 在手機瀏覽器中開啟應用程式")
    print("3. 點擊安裝按鈕將應用程式安裝到手機首頁")
    print("4. 享受使用手電筒應用程式！")
