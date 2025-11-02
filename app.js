class FlashlightApp {
    constructor() {
        this.isFlashlightOn = false;
        this.stream = null;
        this.deferredPrompt = null;
        
        this.init();
    }
    
    async init() {
        this.setupEventListeners();
        this.setupPWA();
        await this.checkPermissions();
        this.updateUI();
    }
    
    setupEventListeners() {
        const flashlightButton = document.getElementById('flashlightButton');
        const installButton = document.getElementById('installButton');
        
        flashlightButton.addEventListener('click', () => this.toggleFlashlight());
        flashlightButton.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.toggleFlashlight();
        });
        
        if (installButton) {
            installButton.addEventListener('click', () => this.installPWA());
        }
        
        // 防止頁面縮放
        document.addEventListener('touchmove', (e) => {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        }, { passive: false });
        
        // 防止雙擊縮放
        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = (new Date()).getTime();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        }, false);
    }
    
    setupPWA() {
        // 監聽 beforeinstallprompt 事件
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            this.deferredPrompt = e;
            this.showInstallButton();
        });
        
        // 監聽 appinstalled 事件
        window.addEventListener('appinstalled', () => {
            this.hideInstallButton();
            this.showMessage('應用程式已成功安裝！', 'success');
        });
        
        // 註冊 Service Worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js')
                .then(registration => {
                    console.log('Service Worker 註冊成功:', registration);
                })
                .catch(error => {
                    console.log('Service Worker 註冊失敗:', error);
                });
        }
    }
    
    async checkPermissions() {
        const statusText = document.getElementById('statusText');
        const permissionStatus = document.getElementById('permissionStatus');
        
        try {
            // 檢查是否支援 MediaDevices API
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                statusText.textContent = '您的設備不支援手電筒功能';
                permissionStatus.textContent = '不支援';
                return;
            }
            
            // 檢查相機權限
            const permission = await navigator.permissions.query({ name: 'camera' });
            
            switch (permission.state) {
                case 'granted':
                    statusText.textContent = '手電筒功能已啟用';
                    permissionStatus.textContent = '權限已授予';
                    break;
                case 'denied':
                    statusText.textContent = '需要相機權限才能使用手電筒';
                    permissionStatus.textContent = '權限被拒絕';
                    break;
                case 'prompt':
                    statusText.textContent = '點擊按鈕時會請求相機權限';
                    permissionStatus.textContent = '等待授權';
                    break;
            }
            
            // 監聽權限變化
            permission.addEventListener('change', () => {
                this.checkPermissions();
            });
            
        } catch (error) {
            console.error('檢查權限時發生錯誤:', error);
            statusText.textContent = '無法檢查權限狀態';
            permissionStatus.textContent = '檢查失敗';
        }
    }
    
    async toggleFlashlight() {
        try {
            if (this.isFlashlightOn) {
                await this.turnOffFlashlight();
            } else {
                await this.turnOnFlashlight();
            }
        } catch (error) {
            console.error('切換手電筒時發生錯誤:', error);
            this.showMessage('無法控制手電筒，請檢查權限設定', 'error');
        }
    }
    
    async turnOnFlashlight() {
        try {
            // 獲取相機權限
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: 'environment' // 使用後置攝像頭
                }
            });
            
            // 獲取視頻軌道
            const videoTrack = this.stream.getVideoTracks()[0];
            
            // 檢查是否支援手電筒控制
            if (!videoTrack.getCapabilities || !videoTrack.getCapabilities().torch) {
                throw new Error('設備不支援手電筒控制');
            }
            
            // 開啟手電筒
            await videoTrack.applyConstraints({
                advanced: [{ torch: true }]
            });
            
            this.isFlashlightOn = true;
            this.updateUI();
            this.showMessage('手電筒已開啟', 'success');
            
        } catch (error) {
            console.error('開啟手電筒失敗:', error);
            
            // 如果無法控制手電筒，顯示全螢幕白色作為替代
            if (error.name === 'NotSupportedError' || error.message.includes('不支援手電筒控制')) {
                this.showFullscreenLight();
            } else {
                throw error;
            }
        }
    }
    
    async turnOffFlashlight() {
        try {
            if (this.stream) {
                const videoTrack = this.stream.getVideoTracks()[0];
                
                // 關閉手電筒
                await videoTrack.applyConstraints({
                    advanced: [{ torch: false }]
                });
                
                // 停止所有軌道
                this.stream.getTracks().forEach(track => track.stop());
                this.stream = null;
            }
            
            this.isFlashlightOn = false;
            this.updateUI();
            this.showMessage('手電筒已關閉', 'info');
            
        } catch (error) {
            console.error('關閉手電筒失敗:', error);
            this.isFlashlightOn = false;
            this.updateUI();
        }
    }
    
    showFullscreenLight() {
        // 創建全螢幕白色覆蓋層作為手電筒替代
        const lightOverlay = document.createElement('div');
        lightOverlay.id = 'lightOverlay';
        lightOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: white;
            z-index: 9999;
            display: flex;
            justify-content: center;
            align-items: center;
            font-size: 2rem;
            color: #333;
            cursor: pointer;
        `;
        lightOverlay.innerHTML = '💡 點擊關閉手電筒';
        lightOverlay.addEventListener('click', () => {
            document.body.removeChild(lightOverlay);
            this.isFlashlightOn = false;
            this.updateUI();
        });
        
        document.body.appendChild(lightOverlay);
        this.isFlashlightOn = true;
        this.updateUI();
        this.showMessage('使用螢幕手電筒模式', 'info');
    }
    
    updateUI() {
        const flashlightButton = document.getElementById('flashlightButton');
        const flashlightIcon = document.getElementById('flashlightIcon');
        const buttonText = document.getElementById('buttonText');
        
        if (this.isFlashlightOn) {
            flashlightButton.classList.add('active');
            flashlightIcon.textContent = '🔦';
            buttonText.textContent = '點擊關閉手電筒';
        } else {
            flashlightButton.classList.remove('active');
            flashlightIcon.textContent = '💡';
            buttonText.textContent = '點擊開啟手電筒';
        }
    }
    
    showInstallButton() {
        const installButton = document.getElementById('installButton');
        if (installButton) {
            installButton.style.display = 'inline-block';
        }
    }
    
    hideInstallButton() {
        const installButton = document.getElementById('installButton');
        if (installButton) {
            installButton.style.display = 'none';
        }
    }
    
    async installPWA() {
        if (!this.deferredPrompt) {
            this.showMessage('安裝提示不可用', 'error');
            return;
        }
        
        try {
            this.deferredPrompt.prompt();
            const { outcome } = await this.deferredPrompt.userChoice;
            
            if (outcome === 'accepted') {
                this.showMessage('安裝已開始...', 'success');
            } else {
                this.showMessage('安裝已取消', 'info');
            }
            
            this.deferredPrompt = null;
            this.hideInstallButton();
            
        } catch (error) {
            console.error('安裝PWA時發生錯誤:', error);
            this.showMessage('安裝失敗，請稍後再試', 'error');
        }
    }
    
    showMessage(message, type = 'info') {
        // 創建臨時消息提示
        const messageElement = document.createElement('div');
        messageElement.style.cssText = `
            position: fixed;
            top: 20px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
            color: white;
            padding: 12px 24px;
            border-radius: 25px;
            font-weight: 500;
            z-index: 10000;
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
            animation: slideIn 0.3s ease;
        `;
        messageElement.textContent = message;
        
        // 添加動畫樣式
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(-50%) translateY(-100%); opacity: 0; }
                to { transform: translateX(-50%) translateY(0); opacity: 1; }
            }
        `;
        document.head.appendChild(style);
        
        document.body.appendChild(messageElement);
        
        // 3秒後自動移除
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.parentNode.removeChild(messageElement);
            }
        }, 3000);
    }
}

// 當頁面加載完成後初始化應用程式
document.addEventListener('DOMContentLoaded', () => {
    new FlashlightApp();
});

// 處理頁面可見性變化
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        // 頁面隱藏時關閉手電筒
        const app = window.flashlightApp;
        if (app && app.isFlashlightOn) {
            app.turnOffFlashlight();
        }
    }
});

// 處理頁面卸載
window.addEventListener('beforeunload', () => {
    const app = window.flashlightApp;
    if (app && app.isFlashlightOn) {
        app.turnOffFlashlight();
    }
});
