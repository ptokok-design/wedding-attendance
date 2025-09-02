// 全局變量
let selectedAttendance = null;
let familyQuantity = 0;
let petQuantity = 0;

// 頁面載入完成後執行
document.addEventListener('DOMContentLoaded', function() {
    // 隱藏除了請帖和參加按鈕之外的所有內容
    hideAllContentExceptInvitation();
    
    // 初始化功能
    initAttendanceButtons();
    initMessageForm();
    // 移除 loadMessages() 調用，留言只會在確認參加後載入
});

// 隱藏除了請帖和參加按鈕之外的所有內容
function hideAllContentExceptInvitation() {
    // 隱藏參加表單
    const attendanceForm = document.getElementById('attendanceForm');
    if (attendanceForm) {
        attendanceForm.style.display = 'none';
    }
    
    // 隱藏無法參加表單
    const noAttendanceForm = document.getElementById('noAttendanceForm');
    if (noAttendanceForm) {
        noAttendanceForm.style.display = 'none';
    }
    
    // 隱藏詳情區塊
    const detailsSection = document.querySelector('.details-section');
    if (detailsSection) {
        detailsSection.style.display = 'none';
    }
    
    // 隱藏留言板
    const messageSection = document.querySelector('.message-section');
    if (messageSection) {
        messageSection.style.display = 'none';
    }
    
    // 隱藏留言列表
    const messagesListSection = document.querySelector('.messages-list-section');
    if (messagesListSection) {
        messagesListSection.style.display = 'none';
    }
}

// 初始化參加按鈕
function initAttendanceButtons() {
    const attendanceButtons = document.querySelectorAll('.attendance-btn');
    const attendanceForm = document.getElementById('attendanceForm');
    const noAttendanceForm = document.getElementById('noAttendanceForm');
    const nameInput = document.getElementById('attendance-guest-name');
    const noNameInput = document.getElementById('no-attendance-guest-name');
    const phoneInput = document.getElementById('guest-phone');
    const submitAttendanceBtn = document.getElementById('submitAttendance');
    const submitNoAttendanceBtn = document.getElementById('submitNoAttendance');
    
    if (!attendanceForm || !noAttendanceForm || !nameInput || !noNameInput || !phoneInput || !submitAttendanceBtn || !submitNoAttendanceBtn) {
        console.error('找不到必要的表單元素');
        return;
    }
    
    // 為每個參加按鈕添加點擊事件
    attendanceButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // 移除所有按鈕的選中狀態
            attendanceButtons.forEach(b => b.classList.remove('selected'));
            
            // 添加當前按鈕的選中狀態
            this.classList.add('selected');
            
            // 設置選擇的參加狀態
            selectedAttendance = this.dataset.attendance;
            
            // 儲存選擇到本地
            localStorage.setItem('attendance', selectedAttendance);
            
            // 隱藏所有表單
            attendanceForm.style.display = 'none';
            noAttendanceForm.style.display = 'none';
            
            // 根據選擇顯示對應的表單
            if (selectedAttendance === 'yes') {
                attendanceForm.style.display = 'block';
            } else if (selectedAttendance === 'no') {
                noAttendanceForm.style.display = 'block';
            }
            
            // 滾動到表單區域
            setTimeout(() => {
                let targetElement;
                if (selectedAttendance === 'yes') {
                    targetElement = attendanceForm;
                } else {
                    targetElement = noAttendanceForm;
                }
                
                if (targetElement) {
                    // 確保表單已顯示
                    targetElement.style.display = 'block';
                    
                    // 等待DOM更新
                    setTimeout(() => {
                        // 計算滾動位置
                        const rect = targetElement.getBoundingClientRect();
                        const scrollTop = window.pageYOffset + rect.top - 50; // 留50px間距
                        
                        // 使用自定義緩慢滾動
                        const startPosition = window.pageYOffset;
                        const distance = scrollTop - startPosition;
                        const duration = 1200; // 增加滾動時間到1.2秒
                        let startTime = null;
                        
                        function slowScroll(currentTime) {
                            if (startTime === null) startTime = currentTime;
                            const timeElapsed = currentTime - startTime;
                            const progress = Math.min(timeElapsed / duration, 1);
                            
                            // 使用easeInOutCubic緩動函數，讓滾動更平滑
                            const easeInOutCubic = progress < 0.5 
                                ? 4 * progress * progress * progress 
                                : 1 - Math.pow(-2 * progress + 2, 3) / 2;
                            
                            const currentPosition = startPosition + (distance * easeInOutCubic);
                            window.scrollTo(0, currentPosition);
                            
                            if (progress < 1) {
                                requestAnimationFrame(slowScroll);
                            }
                        }
                        
                        requestAnimationFrame(slowScroll);
                    }, 50);
                }
            }, 200);
        });
    });
    
    // 初始化數量控制按鈕
    initQuantityControls();
    
    // 參加表單提交功能
    submitAttendanceBtn.addEventListener('click', async function() {
        const name = nameInput.value.trim();
        const phone = phoneInput.value.trim();
        
        // 驗證姓名
        if (!name) {
            showMessage('請輸入您的姓名', 'error');
            return;
        }
        
        // 驗證電話號碼
        if (!phone) {
            showMessage('請輸入您的電話號碼', 'error');
            return;
        }
        
        // 簡單的電話號碼格式驗證
        const phoneRegex = /^[0-9]{8,11}$/;
        if (!phoneRegex.test(phone)) {
            showMessage('請輸入有效的電話號碼', 'error');
            return;
        }
        
        // 顯示提交中狀態
        const originalText = this.textContent;
        this.textContent = '提交中...';
        this.disabled = true;
        
        try {
            // 檢查用戶是否已選擇參加或不參加
            if (!selectedAttendance) {
                showMessage('請先選擇是否參加', 'error');
                return;
            }
            
            // 提交到後端
            let apiUrl = window.location.protocol === 'file:' ? 'http://localhost:3000/api/respond' : '/api/respond';
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: name,
                    attending: selectedAttendance === 'yes',
                    message: `電話: ${phone}, 攜眷: ${familyQuantity}人, 攜寵物: ${petQuantity}隻`
                })
            });
            
            if (!response.ok) {
                throw new Error(`提交失敗: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('提交成功:', result);
            
            // 儲存參加資訊到本地
            const attendanceData = {
                name: name,
                phone: phone,
                familyQuantity: familyQuantity,
                petQuantity: petQuantity,
            };
            localStorage.setItem('attendanceData', JSON.stringify(attendanceData));
            
            // 顯示感謝語句並隱藏所有輸入框
            const attendanceSection = document.querySelector('.attendance-section');
            if (attendanceSection) {
                // 隱藏所有參加相關的輸入框和按鈕
                const attendanceButtons = document.querySelectorAll('.attendance-btn');
                attendanceButtons.forEach(btn => btn.style.display = 'none');
                attendanceForm.style.display = 'none';
                
                // 創建感謝語句
                const thankYouMessage = document.createElement('div');
                const isAttending = selectedAttendance === 'yes';
                
                thankYouMessage.innerHTML = `
                    <div style="background: rgba(255,255,255,0.95); padding: 30px; border-radius: 15px; margin: 20px 0; box-shadow: 0 4px 15px rgba(0,0,0,0.1); text-align: center;">
                        <h3 style="color: #d2b48c; margin-bottom: 20px; font-size: 1.5rem;">🎉 感謝您的回覆！</h3>
                        <p style="color: #2c3e50; font-size: 1.1rem; margin-bottom: 15px; line-height: 1.6;">
                            我們已收到您的確認：${isAttending ? '會參加' : '無法參加'}
                        </p>
                        ${isAttending ? `
                            <p style="color: #d2b48c; font-size: 1.2rem; font-weight: 600; margin-bottom: 10px;">
                                11月22號見！
                            </p>
                        ` : `
                            <p style="color: #7f8c8d; font-size: 0.9rem;">
                                雖然您無法參加，但我們仍然感受到您的愛
                            </p>
                        `}
                    </div>
                `;
                
                // 如果選擇參加，顯示日期時間和地點詳情區塊
                if (isAttending) {
                    const detailsSection = document.querySelector('.details-section');
                    if (detailsSection) {
                        detailsSection.style.display = 'block';
                        // 添加淡入動畫
                        detailsSection.style.opacity = '0';
                        detailsSection.style.transform = 'translateY(20px)';
                        setTimeout(() => {
                            detailsSection.style.transition = 'all 0.5s ease-out';
                            detailsSection.style.opacity = '1';
                            detailsSection.style.transform = 'translateY(0)';
                        }, 100);
                        
                        // 在詳情區塊下方顯示留言板
                        setTimeout(() => {
                            // 顯示留言板
                            const messageSection = document.querySelector('.message-section');
                            if (messageSection) {
                                messageSection.style.display = 'block';
                                messageSection.style.opacity = '0';
                                messageSection.style.transform = 'translateY(20px)';
                                setTimeout(() => {
                                    messageSection.style.transition = 'all 0.5s ease-out';
                                    messageSection.style.opacity = '1';
                                    messageSection.style.transform = 'translateY(0)';
                                }, 100);
                            }
                            
                            // 顯示留言列表
                            const messagesListSection = document.querySelector('.messages-list-section');
                            if (messagesListSection) {
                                messagesListSection.style.display = 'block';
                                messagesListSection.style.opacity = '0';
                                messagesListSection.style.transform = 'translateY(20px)';
                                setTimeout(() => {
                                    messagesListSection.style.transition = 'all 0.5s ease-out';
                                    messagesListSection.style.opacity = '1';
                                    messagesListSection.style.transform = 'translateY(0)';
                                }, 100);
                            }
                            
                            // 在留言板顯示後才載入留言
                            setTimeout(() => {
                                loadMessages();
                            }, 200);
                        }, 600); // 延遲600ms，讓詳情區塊先顯示
                    }
                }
                
                // 如果選擇不參加，也顯示留言板
                if (!isAttending) {
                    setTimeout(() => {
                        // 顯示留言板
                        const messageSection = document.querySelector('.message-section');
                        if (messageSection) {
                            messageSection.style.display = 'block';
                            messageSection.style.opacity = '0';
                            messageSection.style.transform = 'translateY(20px)';
                            setTimeout(() => {
                                messageSection.style.transition = 'all 0.5s ease-out';
                                messageSection.style.opacity = '1';
                                messageSection.style.transform = 'translateY(0)';
                            }, 100);
                        }
                        
                        // 顯示留言列表
                        const messagesListSection = document.querySelector('.messages-list-section');
                        if (messagesListSection) {
                            messagesListSection.style.display = 'block';
                            messagesListSection.style.opacity = '0';
                            messagesListSection.style.transform = 'translateY(20px)';
                            setTimeout(() => {
                                messagesListSection.style.transition = 'all 0.5s ease-out';
                                messagesListSection.style.opacity = '1';
                                messagesListSection.style.transform = 'translateY(0)';
                            }, 100);
                        }
                        
                        // 在留言板顯示後才載入留言
                        setTimeout(() => {
                            loadMessages();
                        }, 200);
                    }, 300);
                }
                
                // 將感謝語句插入到參與區域
                attendanceSection.appendChild(thankYouMessage);
                
                // 滾動到感謝語句
                thankYouMessage.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
            }
            
            // 清空表單數據
            phoneInput.value = '';
            familyQuantity = 0;
            petQuantity = 0;
            document.getElementById('familyQuantity').textContent = '0';
            document.getElementById('petQuantity').textContent = '0';
            updateQuantityButtons();
            
        } catch (error) {
            console.error('提交失敗:', error);
            showMessage(`提交失敗：${error.message}，請稍後再試`, 'error');
        } finally {
            // 恢復按鈕狀態
            this.textContent = originalText;
            this.disabled = false;
        }
    });
    
    // 無法參加表單提交功能
    submitNoAttendanceBtn.addEventListener('click', async function() {
        const name = noNameInput.value.trim();
        
        // 驗證姓名
        if (!name) {
            showMessage('請輸入您的姓名', 'error');
            return;
        }
        
        // 顯示提交中狀態
        const originalText = this.textContent;
        this.textContent = '提交中...';
        this.disabled = true;
        
        try {
            // 提交到後端
            let apiUrl = window.location.protocol === 'file:' ? 'http://localhost:3000/api/respond' : '/api/respond';
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: name,
                    attending: false,
                    message: '無法參加'
                })
            });
            
            if (!response.ok) {
                throw new Error(`提交失敗: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('提交成功:', result);
            
            // 顯示成功訊息
            showMessage('無法參加確認已提交！感謝您的回覆', 'success');
            
            // 隱藏無法參加表單
            noAttendanceForm.style.display = 'none';
            
            // 隱藏參加按鈕
            const attendanceButtons = document.querySelectorAll('.attendance-btn');
            attendanceButtons.forEach(btn => btn.style.display = 'none');
            
            // 顯示留言板和留言列表（帶動畫效果）
            const messageSection = document.querySelector('.message-section');
            if (messageSection) {
                messageSection.style.display = 'block';
                messageSection.style.opacity = '0';
                messageSection.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    messageSection.style.transition = 'all 0.5s ease-out';
                    messageSection.style.opacity = '1';
                    messageSection.style.transform = 'translateY(0)';
                }, 100);
            }
            
            const messagesListSection = document.querySelector('.messages-list-section');
            if (messagesListSection) {
                messagesListSection.style.display = 'block';
                messagesListSection.style.opacity = '0';
                messagesListSection.style.transform = 'translateY(20px)';
                setTimeout(() => {
                    messagesListSection.style.transition = 'all 0.5s ease-out';
                    messagesListSection.style.opacity = '1';
                    messagesListSection.style.transform = 'translateY(0)';
                }, 100);
            }
            
            // 在留言板顯示後才載入留言
            setTimeout(() => {
                loadMessages();
            }, 200);
            
            // 清空表單
            noNameInput.value = '';
            
        } catch (error) {
            console.error('提交失敗:', error);
            showMessage(`提交失敗：${error.message}，請稍後再試`, 'error');
        } finally {
            // 恢復按鈕狀態
            this.textContent = originalText;
            this.disabled = false;
        }
    });
    
    // 載入之前選擇的答案
    const savedAttendance = localStorage.getItem('attendance');
    if (savedAttendance) {
        selectedAttendance = savedAttendance;
        
        // 載入之前保存的資料
        const savedAttendanceData = localStorage.getItem('attendanceData');
        if (savedAttendanceData) {
            try {
                const data = JSON.parse(savedAttendanceData);
                familyQuantity = data.familyQuantity || 0;
                petQuantity = data.petQuantity || 0;
                updateQuantityButtons();
            } catch (e) {
                console.error('載入保存的資料失敗:', e);
            }
        }
    }
}

// 初始化數量控制
function initQuantityControls() {
    const familyMinusBtn = document.querySelector('[data-type="family"].minus');
    const familyPlusBtn = document.querySelector('[data-type="family"].plus');
    const petMinusBtn = document.querySelector('[data-type="pet"].minus');
    const petPlusBtn = document.querySelector('[data-type="pet"].plus');
    
    if (familyMinusBtn && familyPlusBtn) {
        familyMinusBtn.addEventListener('click', () => {
            if (familyQuantity > 0) {
                familyQuantity--;
                document.getElementById('familyQuantity').textContent = familyQuantity;
                updateQuantityButtons();
            }
        });
        
        familyPlusBtn.addEventListener('click', () => {
            if (familyQuantity < 5) {
                familyQuantity++;
                document.getElementById('familyQuantity').textContent = familyQuantity;
                updateQuantityButtons();
            }
        });
    }
    
    if (petMinusBtn && petPlusBtn) {
        petMinusBtn.addEventListener('click', () => {
            if (petQuantity > 0) {
                petQuantity--;
                document.getElementById('petQuantity').textContent = petQuantity;
                updateQuantityButtons();
            }
        });
        
        petPlusBtn.addEventListener('click', () => {
            if (petQuantity < 5) {
                petQuantity++;
                document.getElementById('petQuantity').textContent = petQuantity;
                updateQuantityButtons();
            }
        });
    }
    
    // 初始化按鈕狀態
    updateQuantityButtons();
}

// 更新數量按鈕狀態
function updateQuantityButtons() {
    const familyMinusBtn = document.querySelector('[data-type="family"].minus');
    const familyPlusBtn = document.querySelector('[data-type="family"].plus');
    const petMinusBtn = document.querySelector('[data-type="pet"].minus');
    const petPlusBtn = document.querySelector('[data-type="pet"].plus');
    
    if (familyMinusBtn && familyPlusBtn) {
        familyMinusBtn.disabled = familyQuantity === 0;
        familyPlusBtn.disabled = familyQuantity === 5;
    }
    
    if (petMinusBtn && petPlusBtn) {
        petMinusBtn.disabled = petQuantity === 0;
        petPlusBtn.disabled = petQuantity === 5;
    }
}

// 初始化留言表單
function initMessageForm() {
    const submitMessageBtn = document.getElementById('submitMessage');
    if (!submitMessageBtn) {
        console.error('找不到留言提交按鈕');
        return;
    }
    
    submitMessageBtn.addEventListener('click', async function() {
        const messageInput = document.getElementById('guestMessage');
        
        if (!messageInput) {
            console.error('找不到留言表單元素');
            return;
        }
        
        // 從本地儲存獲取客人姓名
        const savedAttendanceData = localStorage.getItem('attendanceData');
        let name = '';
        
        if (savedAttendanceData) {
            try {
                const data = JSON.parse(savedAttendanceData);
                name = data.name;
            } catch (e) {
                console.error('載入保存的姓名失敗:', e);
            }
        }
        
        // 如果沒有儲存的姓名，嘗試從無法參加的表單獲取
        if (!name) {
            const noAttendanceName = document.getElementById('no-attendance-guest-name');
            if (noAttendanceName && noAttendanceName.value.trim()) {
                name = noAttendanceName.value.trim();
            }
        }
        
        const message = messageInput.value.trim();
        
        // 驗證輸入
        if (!name) {
            showMessage('請先完成參加回應，我們需要您的姓名才能送出留言', 'error');
            return;
        }
        
        if (!message) {
            showMessage('請輸入留言內容', 'error');
            return;
        }
        
        // 顯示提交中狀態
        const originalText = this.textContent;
        this.textContent = '提交中...';
        this.disabled = true;
        
        try {
            // 提交留言到後端
            let apiUrl = window.location.protocol === 'file:' ? 'http://localhost:3000/api/messages' : '/api/messages';
            
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: name,
                    message: message
                })
            });
            
            if (!response.ok) {
                throw new Error(`提交失敗: ${response.status}`);
            }
            
            const result = await response.json();
            console.log('留言提交成功:', result);
            
            // 顯示成功訊息
            showMessage('留言已成功送出！', 'success');
            
            // 清空表單
            messageInput.value = '';
            
            // 重新載入留言列表
            loadMessages();
            
        } catch (error) {
            console.error('留言提交失敗:', error);
            showMessage(`留言提交失敗：${error.message}，請稍後再試`, 'error');
        } finally {
            // 恢復按鈕狀態
            this.textContent = originalText;
            this.disabled = false;
        }
    });
}

// 載入留言
async function loadMessages() {
    const messagesList = document.getElementById('messagesList');
    if (!messagesList) {
        console.error('找不到留言列表元素');
        return;
    }
    
    try {
        // 從後端載入留言
        let apiUrl = window.location.protocol === 'file:' ? 'http://localhost:3000/api/messages' : '/api/messages';
        
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`載入失敗: ${response.status}`);
        }
        
        const messages = await response.json();
        console.log('載入留言成功:', messages);
        
        // 清空現有留言
        messagesList.innerHTML = '';
        
        // 按時間排序，最新的在前
        const sortedMessages = messages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        // 顯示留言
        sortedMessages.forEach(msg => {
            addMessageToDisplay(msg);
        });
        
    } catch (error) {
        console.error('載入留言失敗:', error);
        // 顯示錯誤訊息，但不中斷頁面功能
        showMessage('載入留言失敗，但您仍可以發表新留言', 'warning');
    }
}

// 添加留言到顯示區域
function addMessageToDisplay(message) {
    const messagesList = document.getElementById('messagesList');
    if (!messagesList) return;
    
    const messageElement = document.createElement('div');
    messageElement.className = 'message-item';
    
    // 格式化時間
    const timestamp = new Date(message.timestamp);
    const formattedTime = timestamp.toLocaleString('zh-Hant', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    messageElement.innerHTML = `
        <div class="message-header">
            <span class="message-author">${message.name}</span>
            <span class="message-time">${formattedTime}</span>
        </div>
        <div class="message-content">${message.message}</div>
    `;
    
    messagesList.appendChild(messageElement);
}

// 顯示訊息
function showMessage(message, type = 'info') {
    // 創建訊息元素
    const messageElement = document.createElement('div');
    messageElement.className = `message-popup ${type}`;
    messageElement.textContent = message;
    
    // 添加到頁面
    document.body.appendChild(messageElement);
    
    // 顯示動畫
    setTimeout(() => {
        messageElement.classList.add('show');
    }, 100);
    
    // 自動隱藏
    setTimeout(() => {
        messageElement.classList.remove('show');
        setTimeout(() => {
            if (messageElement.parentNode) {
                messageElement.parentNode.removeChild(messageElement);
            }
        }, 300);
    }, 3000);
}

// 添加到日曆功能
function addToCalendar() {
    const eventDetails = {
        title: '婚禮邀請',
        start: '2025-11-22T16:30:00',
        end: '2025-11-22T23:00:00',
        location: '淺水灣ClubONE Repulse Bay',
        description: '誠摯邀請您參加我們的婚禮慶典\n\n時間：2025年11月22日 下午4:30 - 晚上11:00\n地點：淺水灣ClubONE Repulse Bay\n\n期待您的到來！'
    };
    
    // 創建日曆事件URL
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(eventDetails.title)}&dates=${eventDetails.start.replace(/[-:]/g, '')}/${eventDetails.end.replace(/[-:]/g, '')}&location=${encodeURIComponent(eventDetails.location)}&details=${encodeURIComponent(eventDetails.description)}`;
    
    // 打開Google日曆
    window.open(googleCalendarUrl, '_blank');
}

// 打開Google地圖
function openGoogleMaps() {
    const location = '淺水灣ClubONE Repulse Bay';
    const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
    window.open(googleMapsUrl, '_blank');
}
