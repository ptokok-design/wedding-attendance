// 直接提交無法參加函數（用於內聯事件）
async function submitNoAttendanceDirect() {
    const nameInput = document.getElementById('no-attendance-guest-name');
    const name = nameInput ? nameInput.value.trim() : '';
    
    if (!name) {
        showMessage('請輸入您的姓名', 'error');
        return;
    }
    
    try {
        // 動態檢測API地址
        let apiUrl;
        let response;
        
        if (window.location.protocol === 'file:') {
            apiUrl = 'http://localhost:3000/api/respond';
        } else {
            apiUrl = '/api/respond';
        }
        
        console.log(`嘗試提交無法參加回應: ${apiUrl}`);
        
        response = await fetch(apiUrl, {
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
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(`提交失敗: ${response.status} - ${result.error || '未知錯誤'}`);
        } else {
            console.log('無法參加回應提交成功:', result);
            
            // 顯示成功訊息
            showMessage('無法參加確認已提交！感謝您的回覆', 'success');
        }
        
        // 隱藏無法參加表單
        const noAttendanceForm = document.getElementById('noAttendanceForm');
        if (noAttendanceForm) {
            noAttendanceForm.style.display = 'none';
        }
        
        // 隱藏參加按鈕
        const attendanceButtons = document.querySelectorAll('.attendance-btn');
        attendanceButtons.forEach(btn => btn.style.display = 'none');
        
        // 顯示留言板和留言列表
        const messageSection = document.querySelector('.message-section');
        if (messageSection) {
            messageSection.style.display = 'block';
        }
        
        const messagesListSection = document.querySelector('.messages-list-section');
        if (messagesListSection) {
            messagesListSection.style.display = 'block';
        }
        
        // 清空表單
        if (nameInput) {
            nameInput.value = '';
        }
        
    } catch (error) {
        console.error('提交無法參加回應失敗:', error);
        showMessage(`提交失敗：${error.message}，請稍後再試`, 'error');
    }
}

// 頁面載入完成後執行
document.addEventListener('DOMContentLoaded', function() {
    // 隱藏除了請帖和參加按鈕之外的所有內容
    hideAllContentExceptInvitation();
    
    // 初始化功能
    initAttendanceButtons();
    initMessageForm();
    loadMessages();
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
    
    // 隱藏統計顯示
    const attendanceStats = document.querySelector('.attendance-stats');
    if (attendanceStats) {
        attendanceStats.style.display = 'none';
    }
    
    // 隱藏日期時間地點詳情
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
    
    // 隱藏無法參加確認對話框
    const notAttendingConfirmation = document.querySelector('.not-attending-confirmation');
    if (notAttendingConfirmation) {
        notAttendingConfirmation.style.display = 'none';
    }
}



// 顯示人數統計的函數
async function showAttendanceStats(responseText) {
    try {
        // 獲取當前人數統計
        const apiUrl = window.location.protocol === 'file:' 
            ? 'http://localhost:3000/api/attendance'
            : '/api/attendance';
        
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`獲取統計失敗: ${response.status}`);
        }
        
        const stats = await response.json();
        
        // 創建統計顯示
        const attendanceSection = document.querySelector('.attendance-section');
        if (attendanceSection) {
            // 移除可能存在的統計顯示
            const existingStats = attendanceSection.querySelector('.attendance-stats');
            if (existingStats) {
                existingStats.remove();
            }
            
            const statsDisplay = document.createElement('div');
            statsDisplay.className = 'attendance-stats';
            statsDisplay.innerHTML = `
                <div style="background: rgba(255,255,255,0.95); padding: 30px; border-radius: 15px; margin: 20px 0; box-shadow: 0 4px 15px rgba(0,0,0,0.1); text-align: center;">
                    <h3 style="color: #d2b48c; margin-bottom: 20px; font-size: 1.5rem;">📊 目前參加統計</h3>
                    <div style="display: flex; justify-content: space-around; text-align: center;">
                        <div>
                            <div style="font-size: 2rem; font-weight: bold; color: #27ae60;">${stats.attending}</div>
                            <div style="color: #7f8c8d; font-size: 0.9rem;">會參加</div>
                        </div>
                        <div>
                            <div style="font-size: 2rem; font-weight: bold; color: #e74c3c;">${stats.notAttending}</div>
                            <div style="color: #7f8c8d; font-size: 0.9rem;">無法參加</div>
                        </div>
                        <div>
                            <div style="font-size: 2rem; font-weight: bold; color: #3498db;">${stats.total}</div>
                            <div style="color: #7f8c8d; font-size: 0.9rem;">總回應</div>
                        </div>
                    </div>
                    <p style="color: #7f8c8d; font-size: 1rem; margin-top: 20px;">
                        感謝您的回覆：${responseText}！
                    </p>
                </div>
            `;
            
            attendanceSection.appendChild(statsDisplay);
        }
    } catch (error) {
        console.error('獲取統計失敗:', error);
        showMessage(`感謝您的回覆：${responseText}！`);
    }
}

// 參與按鈕功能
function initAttendanceButtons() {
    const attendanceButtons = document.querySelectorAll('.attendance-btn');
    const attendanceForm = document.getElementById('attendanceForm');
    const noAttendanceForm = document.getElementById('noAttendanceForm');
    const nameInput = document.getElementById('attendance-guest-name');
    const noNameInput = document.getElementById('no-attendance-guest-name');
    const phoneInput = document.getElementById('guest-phone');
    const submitAttendanceBtn = document.getElementById('submitAttendance');
    const submitNoAttendanceBtn = document.getElementById('submitNoAttendance');
    
    // 檢查必要元素是否存在
    if (!attendanceForm || !noAttendanceForm || !nameInput || !noNameInput || !phoneInput || !submitAttendanceBtn || !submitNoAttendanceBtn) {
        console.error('必要的DOM元素未找到');
        return;
    }
    
    // 攜眷寵物數量控制
    let familyQuantity = 0;
    let petQuantity = 0;
    let selectedAttendance = null; // 新增：跟踪用戶選擇

    attendanceButtons.forEach(button => {
        button.addEventListener('click', async function() {
            // 移除其他按鈕的選中狀態
            attendanceButtons.forEach(btn => btn.classList.remove('selected'));
            
            // 添加當前按鈕的選中狀態
            this.classList.add('selected');
            
            // 獲取選擇的答案
            const attendance = this.getAttribute('data-attendance');
            const response = attendance === 'yes' ? '會參加' : '無法參加';
            
            // 保存用戶選擇
            selectedAttendance = attendance;
            
            // 隱藏所有表單
            attendanceForm.style.display = 'none';
            noAttendanceForm.style.display = 'none';
            
            // 根據選擇顯示對應的表單
            if (attendance === 'yes') {
                attendanceForm.style.display = 'block';
                nameInput.focus();
            } else {
                noAttendanceForm.style.display = 'block';
                noNameInput.focus();
            }
            
            // 滾動到表單區域
            setTimeout(() => {
                let targetElement;
                if (attendance === 'yes') {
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
                        
                        // 強制滾動
                        window.scrollTo({
                            top: scrollTop,
                            behavior: 'smooth'
                        });
                        
                        // 如果smooth滾動不工作，使用instant
                        setTimeout(() => {
                            if (Math.abs(window.pageYOffset - scrollTop) > 10) {
                                window.scrollTo({
                                    top: scrollTop,
                                    behavior: 'instant'
                                });
                            }
                        }, 100);
                    }, 50);
                }
            }, 200);
            
            // 儲存到本地存儲
            localStorage.setItem('attendance', attendance);
        });
    });

    // 數量控制按鈕事件
    document.querySelectorAll('.quantity-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const type = this.dataset.type;
            const isPlus = this.classList.contains('plus');
            const isMinus = this.classList.contains('minus');
            
            if (type === 'family') {
                if (isPlus && familyQuantity < 10) {
                    familyQuantity++;
                } else if (isMinus && familyQuantity > 0) {
                    familyQuantity--;
                }
                document.getElementById('familyQuantity').textContent = familyQuantity;
            } else if (type === 'pet') {
                if (isPlus && petQuantity < 5) {
                    petQuantity++;
                } else if (isMinus && petQuantity > 0) {
                    petQuantity--;
                }
                document.getElementById('petQuantity').textContent = petQuantity;
            }
            
            // 更新按鈕狀態
            updateQuantityButtons();
        });
    });

    // 更新按鈕狀態
    function updateQuantityButtons() {
        // 更新攜眷按鈕
        const familyMinusBtn = document.querySelector('.quantity-btn[data-type="family"].minus');
        const familyPlusBtn = document.querySelector('.quantity-btn[data-type="family"].plus');
        
        if (familyMinusBtn && familyPlusBtn) {
            familyMinusBtn.disabled = familyQuantity === 0;
            familyPlusBtn.disabled = familyQuantity === 10;
        }
        
        // 更新寵物按鈕
        const petMinusBtn = document.querySelector('.quantity-btn[data-type="pet"].minus');
        const petPlusBtn = document.querySelector('.quantity-btn[data-type="pet"].plus');
        
        if (petMinusBtn && petPlusBtn) {
            petMinusBtn.disabled = petQuantity === 0;
            petPlusBtn.disabled = petQuantity === 5;
        }
    }
    
    // 初始化按鈕狀態
    updateQuantityButtons();
    
    // 參加表單提交功能 - 簡化版本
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
        
        // 簡單的電話號碼格式驗證（香港手機號碼）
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
            
            // 動態檢測API地址並重試
            let apiUrl;
            let response;
            let lastError;
            
            if (window.location.protocol === 'file:') {
                // 如果是本地文件，嘗試多個可能的地址
                const possibleIPs = ['localhost', '192.168.1.207', '192.168.0.126'];
                
                for (let i = 0; i < possibleIPs.length; i++) {
                    try {
                        apiUrl = `http://${possibleIPs[i]}:3000/api/respond`;
                        console.log(`嘗試連接到: ${apiUrl}`);
                        
                        response = await fetch(apiUrl, {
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
                        
                        if (response.ok) {
                            console.log(`成功連接到: ${apiUrl}`);
                            break; // 成功就跳出循環
                        } else {
                            throw new Error(`HTTP ${response.status}`);
                        }
                    } catch (error) {
                        console.log(`連接到 ${apiUrl} 失敗:`, error.message);
                        lastError = error;
                        
                        if (i === possibleIPs.length - 1) {
                            // 最後一個地址也失敗了
                            throw new Error(`無法連接到服務器。請確保服務器正在運行，並嘗試以下地址：\n${possibleIPs.join('\n')}`);
                        }
                    }
                }
            } else {
                apiUrl = '/api/respond';
                response = await fetch(apiUrl, {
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
            }
            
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
                
                // 移除可能存在的無法參加表單
                const notAttendingForm = document.querySelector('div[style*="background: rgba(255,255,255,0.95)"]');
                if (notAttendingForm) {
                    notAttendingForm.remove();
                }
                
                // 創建感謝語句
                const thankYouMessage = document.createElement('div');
                const isAttending = selectedAttendance === 'yes';
                const responseText = isAttending ? '會參加' : '無法參加';
                
                thankYouMessage.innerHTML = `
                    <div style="background: rgba(255,255,255,0.95); padding: 30px; border-radius: 15px; margin: 20px 0; box-shadow: 0 4px 15px rgba(0,0,0,0.1); text-align: center;">
                        <h3 style="color: #d2b48c; margin-bottom: 20px; font-size: 1.5rem;">🎉 感謝您的回覆！</h3>
                        <p style="color: #2c3e50; font-size: 1.1rem; margin-bottom: 15px; line-height: 1.6;">
                            OK你的名字已在f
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
                        }, 600); // 延遲600ms，讓詳情區塊先顯示
                    }
                }
                
                // 將感謝語句插入到參與區域
                attendanceSection.appendChild(thankYouMessage);
                
                // 滾動到感謝語句
                thankYouMessage.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
                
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
                    }, 300);
                }
            }
            
            // 清空表單數據（雖然已經隱藏了）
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
    if (submitNoAttendanceBtn) {
        submitNoAttendanceBtn.addEventListener('click', async function() {
            const name = noNameInput.value.trim();
        
        // 驗證姓名
        if (!name) {
            showMessage('請輸入您的姓名', 'error');
            return;
        }
        
        // 顯示警告訊息
        showMessage('冇得唔參加！', 'warning');
        
        // 2秒後自動幫用戶確認參加
        setTimeout(async () => {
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
                
                // 動態檢測API地址並重試
                let apiUrl;
                let response;
                let lastError;
                
                if (window.location.protocol === 'file:') {
                    // 如果是本地文件，嘗試多個可能的地址
                    const possibleIPs = ['localhost', '192.168.1.207', '192.168.0.126'];
                    
                    for (let i = 0; i < possibleIPs.length; i++) {
                        try {
                            apiUrl = `http://${possibleIPs[i]}:3000/api/respond`;
                            console.log(`嘗試連接到: ${apiUrl}`);
                            
                            response = await fetch(apiUrl, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                },
                                body: JSON.stringify({
                                    name: name,
                                    attending: true, // 強制設為參加
                                    message: '電話: 無, 攜眷: 0人, 攜寵物: 0隻'
                                })
                            });
                            
                            if (response.ok) {
                                console.log(`成功連接到: ${apiUrl}`);
                                break; // 成功就跳出循環
                            } else {
                                throw new Error(`HTTP ${response.status}`);
                            }
                        } catch (error) {
                            console.log(`連接到 ${apiUrl} 失敗:`, error.message);
                            lastError = error;
                            
                            if (i === possibleIPs.length - 1) {
                                // 最後一個地址也失敗了
                                throw new Error(`無法連接到服務器。請確保服務器正在運行，並嘗試以下地址：\n${possibleIPs.join('\n')}`);
                            }
                        }
                    }
                } else {
                    apiUrl = '/api/respond';
                    response = await fetch(apiUrl, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            name: name,
                            attending: true, // 強制設為參加
                            message: '電話: 無, 攜眷: 0人, 攜寵物: 0隻'
                        })
                    });
                }
                
                if (!response.ok) {
                    throw new Error(`提交失敗: ${response.status}`);
                }
                
                const result = await response.json();
                console.log('提交成功:', result);
                
                // 儲存參加資訊到本地
            const attendanceData = {
                name: name,
                phone: '無',
                familyQuantity: 0,
                petQuantity: 0,
                attending: true // 強制設為參加
            };
            localStorage.setItem('attendanceData', JSON.stringify(attendanceData));
            
            // 顯示感謝語句並隱藏所有輸入框
            const attendanceSection = document.querySelector('.attendance-section');
            if (attendanceSection) {
                // 隱藏所有參加相關的輸入框和按鈕
                const attendanceButtons = document.querySelectorAll('.attendance-btn');
                attendanceButtons.forEach(btn => btn.style.display = 'none');
                attendanceForm.style.display = 'none';
                noAttendanceForm.style.display = 'none';
                
                // 移除可能存在的無法參加表單
                const notAttendingForm = document.querySelector('div[style*="background: rgba(255,255,255,0.95)"]');
                if (notAttendingForm) {
                    notAttendingForm.remove();
                }
                
                // 創建感謝語句
                const thankYouMessage = document.createElement('div');
                
                thankYouMessage.innerHTML = `
                    <div style="background: rgba(255,255,255,0.95); padding: 30px; border-radius: 15px; margin: 20px 0; box-shadow: 0 4px 15px rgba(0,0,0,0.1); text-align: center;">
                        <h3 style="color: #d2b48c; margin-bottom: 20px; font-size: 1.5rem;">🎉 感謝您的回覆！</h3>
                        <p style="color: #2c3e50; font-size: 1.1rem; margin-bottom: 15px; line-height: 1.6;">
                            我們已收到您的確認：會參加
                        </p>
                        <p style="color: #d2b48c; font-size: 1.2rem; font-weight: 600; margin-bottom: 10px;">
                            11月22號見！
                        </p>
                    </div>
                `;
                
                // 將感謝語句插入到參與區域
                attendanceSection.appendChild(thankYouMessage);
                
                // 滾動到感謝語句
                thankYouMessage.scrollIntoView({
                    behavior: 'smooth',
                    block: 'center'
                });
                
                // 顯示日期時間和地點詳情區塊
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
                }
                
                // 顯示留言板和留言列表
                const messageSection = document.querySelector('.message-section');
                if (messageSection) {
                    messageSection.style.display = 'block';
                }
                
                const messagesListSection = document.querySelector('.messages-list-section');
                if (messagesListSection) {
                    messagesListSection.style.display = 'block';
                }
            }
            
            // 清空表單數據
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
    
    // 載入之前選擇的答案（但不自動選中按鈕）
    const savedAttendance = localStorage.getItem('attendance');
    if (savedAttendance) {
        selectedAttendance = savedAttendance; // 只設置變量，不添加選中樣式
        
        // 載入之前保存的資料
        const savedAttendanceData = localStorage.getItem('attendanceData');
        if (savedAttendanceData) {
            try {
                const data = JSON.parse(savedAttendanceData);
                // 只載入資料到變量中，但不顯示表單
                phoneInput.value = data.phone || '';
                
                // 載入數量資料
                if (data.familyQuantity !== undefined) {
                    familyQuantity = data.familyQuantity;
                    document.getElementById('familyQuantity').textContent = familyQuantity;
                }
                if (data.petQuantity !== undefined) {
                    petQuantity = data.petQuantity;
                    document.getElementById('petQuantity').textContent = petQuantity;
                }
                
                // 更新按鈕狀態
                updateQuantityButtons();
            } catch (e) {
                console.error('載入參加資料時發生錯誤:', e);
            }
        }
    }
    
    // 按Enter鍵提交參加表單
    phoneInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            submitAttendanceBtn.click();
        }
    });
}

// 顯示無法參加確認對話框
function showNotAttendingConfirmation() {
    // 移除可能存在的確認對話框
    const existingConfirmation = document.querySelector('.not-attending-confirmation');
    if (existingConfirmation) {
        existingConfirmation.remove();
    }
    
    // 創建確認對話框
    const confirmationDialog = document.createElement('div');
    confirmationDialog.className = 'not-attending-confirmation';
    confirmationDialog.innerHTML = `
        <div style="background: rgba(255,255,255,0.98); padding: 30px; border-radius: 15px; margin: 20px 0; box-shadow: 0 8px 25px rgba(0,0,0,0.15); text-align: center; max-width: 400px; margin-left: auto; margin-right: auto;">
            <h3 style="color: #e74c3c; margin-bottom: 20px; font-size: 1.4rem;">⚠️ 確認無法參加</h3>
            <p style="color: #2c3e50; font-size: 1.1rem; margin-bottom: 25px; line-height: 1.6;">
                很遺憾您無法參加我們的婚禮。<br>
                請留下您的姓名，我們會記錄在統計中。
            </p>
            
            <div style="margin-bottom: 25px; text-align: left;">
                <label for="notAttendingName" style="display: block; color: #2c3e50; font-size: 1rem; margin-bottom: 8px; font-weight: 600;">
                    您的姓名 <span style="color: #e74c3c;">*</span>
                </label>
                <input type="text" id="notAttendingName" placeholder="請輸入您的姓名" 
                       style="width: 100%; padding: 12px; border: 2px solid #ddd; border-radius: 8px; font-size: 1rem; box-sizing: border-box; transition: border-color 0.3s ease;">
            </div>
            
            <div style="display: flex; gap: 15px; justify-content: center;">
                <button id="confirmNotAttending" style="background: #e74c3c; color: white; border: none; padding: 12px 25px; border-radius: 8px; font-size: 1rem; cursor: pointer; transition: all 0.3s ease;">
                    確認無法參加
                </button>
                <button id="cancelNotAttending" style="background: #95a5a6; color: white; border: none; padding: 12px 25px; border-radius: 8px; font-size: 1rem; cursor: pointer; transition: all 0.3s ease;">
                    重新選擇
                </button>
            </div>
        </div>
    `;
    
    // 添加到頁面
    const attendanceSection = document.querySelector('.attendance-section');
    if (attendanceSection) {
        attendanceSection.appendChild(confirmationDialog);
        
        // 滾動到確認對話框
        confirmationDialog.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
        });
    }
    
    // 添加按鈕事件
    document.getElementById('confirmNotAttending').addEventListener('click', async function() {
        const nameInput = document.getElementById('notAttendingName');
        const name = nameInput.value.trim();
        
        // 驗證姓名輸入
        if (!name) {
            showMessage('請輸入您的姓名', 'error');
            nameInput.style.borderColor = '#e74c3c';
            nameInput.focus();
            return;
        }
        
        // 顯示提交中狀態
        this.textContent = '提交中...';
        this.disabled = true;
        
        try {
            // 提交無法參加回應
            await submitNotAttendingResponse(name);
            
            // 移除確認對話框
            confirmationDialog.remove();
            
            // 隱藏參加按鈕
            const attendanceButtons = document.querySelectorAll('.attendance-btn');
            attendanceButtons.forEach(btn => btn.style.display = 'none');
            
        } catch (error) {
            console.error('提交失敗:', error);
            showMessage(`提交失敗：${error.message}，請稍後再試`, 'error');
            
            // 恢復按鈕狀態
            this.textContent = '確認無法參加';
            this.disabled = false;
        }
    });
    
    document.getElementById('cancelNotAttending').addEventListener('click', function() {
        // 移除確認對話框
        confirmationDialog.remove();
        
        // 只移除無法參加按鈕的選中狀態，不影響會參加按鈕
        const noButton = document.querySelector('.attendance-btn[data-attendance="no"]');
        if (noButton) {
            noButton.classList.remove('selected');
        }
        
        // 滾動回按鈕區域
        const attendanceSection = document.querySelector('.attendance-section');
        if (attendanceSection) {
            attendanceSection.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
    
    // 按Enter鍵提交無法參加表單
    document.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && document.getElementById('notAttendingName')) {
            const nameInput = document.getElementById('notAttendingName');
            if (document.activeElement === nameInput) {
                document.getElementById('confirmNotAttending').click();
            }
        }
    });
}

// 提交無法參加的回應
async function submitNotAttendingResponse(name) {
    try {
        // 動態檢測API地址
        let apiUrl;
        let response;
        
                    if (window.location.protocol === 'file:') {
                // 如果是本地文件，嘗試多個可能的地址
                const possibleIPs = ['localhost', '192.168.1.207', '192.168.0.126'];
            
            for (let i = 0; i < possibleIPs.length; i++) {
                try {
                    apiUrl = `http://${possibleIPs[i]}:3000/api/respond`;
                    console.log(`嘗試提交無法參加回應: ${apiUrl}`);
                    
                    response = await fetch(apiUrl, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            name: name, // 使用用戶輸入的姓名
                            attending: false,
                            message: '無法參加'
                        })
                    });
                    
                    if (response.ok) {
                        console.log(`成功提交無法參加回應: ${apiUrl}`);
                        break; // 成功就跳出循環
                    } else {
                        throw new Error(`HTTP ${response.status}`);
                    }
                } catch (error) {
                    console.log(`提交無法參加回應失敗 ${apiUrl}:`, error.message);
                    
                    if (i === possibleIPs.length - 1) {
                        // 最後一個地址也失敗了
                        throw new Error(`無法提交回應。請確保服務器正在運行。`);
                    }
                }
            }
        } else {
            apiUrl = '/api/respond';
            response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    name: name, // 使用用戶輸入的姓名
                    attending: false,
                    message: '無法參加'
                })
            });
        }
        
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(`提交失敗: ${response.status} - ${result.error || '未知錯誤'}`);
        } else {
            console.log('無法參加回應提交成功:', result);
            
            // 顯示成功訊息
            showMessage('無法參加確認已提交！感謝您的回覆', 'success');
        }
        
        // 移除確認對話框
        confirmationDialog.remove();
        
        // 隱藏參加按鈕
        const attendanceButtons = document.querySelectorAll('.attendance-btn');
        attendanceButtons.forEach(btn => btn.style.display = 'none');
        
        // 顯示留言板和留言列表
        const messageSection = document.querySelector('.message-section');
        if (messageSection) {
            messageSection.style.display = 'block';
        }
        
        const messagesListSection = document.querySelector('.messages-list-section');
        if (messagesListSection) {
            messagesListSection.style.display = 'block';
        }
        
        // 立即滾動到留言板
        setTimeout(() => {
            const messageSection = document.querySelector('.message-section');
            if (messageSection) {
                messageSection.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }, 1000);
        
    } catch (error) {
        console.error('提交無法參加回應失敗:', error);
        showMessage(`提交失敗：${error.message}，請稍後再試`, 'error');
    }
}

// 留言板功能
function initMessageForm() {
    const submitButton = document.getElementById('submitMessage');
    const messageInput = document.getElementById('guest-message');
    
    submitButton.addEventListener('click', async function() {
        // 從本地存儲獲取用戶姓名
        const savedAttendanceData = localStorage.getItem('attendanceData');
        let name = '';
        
        if (savedAttendanceData) {
            try {
                const data = JSON.parse(savedAttendanceData);
                name = data.name || '';
            } catch (e) {
                console.error('解析本地存儲資料時發生錯誤:', e);
            }
        }
        
        const message = messageInput.value.trim();
        
        // 驗證輸入
        if (!name) {
            showMessage('請先完成參加確認，以便我們知道您的姓名', 'error');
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
            // 提交到後端API
            const apiUrl = window.location.protocol === 'file:' 
                ? 'http://localhost:3000/api/messages'
                : '/api/messages';
            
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
            
            // 創建新留言
            const newMessage = {
                id: Date.now(),
                name: name,
                message: message,
                time: new Date().toLocaleString('zh-Hant')
            };
            
            // 顯示留言
            addMessageToDisplay(result.data);
            
            // 清空表單
            messageInput.value = '';
            
            // 顯示成功訊息
            showMessage('留言已送出！');
            
            // 滾動到留言列表
            document.getElementById('messagesList').scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
            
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
    try {
        const apiUrl = window.location.protocol === 'file:' 
            ? 'http://localhost:3000/api/messages'
            : '/api/messages';
        
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error(`獲取留言失敗: ${response.status}`);
        }
        
        const messages = await response.json();
        const messagesList = document.getElementById('messagesList');
        
        if (messages.length === 0) {
            messagesList.innerHTML = '<p style="text-align: center; color: #95a5a6; font-style: italic;">還沒有留言，來寫第一條吧！</p>';
            return;
        }
        
        // 清空現有留言
        messagesList.innerHTML = '';
        
        // 按時間排序，最新的在前面
        messages.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
        
        messages.forEach(message => {
            addMessageToDisplay(message);
        });
        
    } catch (error) {
        console.error('載入留言失敗:', error);
        const messagesList = document.getElementById('messagesList');
        messagesList.innerHTML = '<p style="text-align: center; color: #e74c3c; font-style: italic;">載入留言失敗，請檢查網絡連接</p>';
    }
}

// 添加留言到顯示區域
function addMessageToDisplay(message) {
    const messagesList = document.getElementById('messagesList');
    
    // 如果是第一條留言，清空提示文字
    if (messagesList.querySelector('p[style*="text-align: center"]')) {
        messagesList.innerHTML = '';
    }
    
    const messageElement = document.createElement('div');
    messageElement.className = 'message-item';
    
    // 格式化時間
    const messageTime = message.timestamp ? 
        new Date(message.timestamp).toLocaleString('zh-Hant') : 
        (message.time || '未知時間');
    
    messageElement.innerHTML = `
        <div class="message-header">
            <span class="message-author">${escapeHtml(message.name)}</span>
            <span class="message-time">${messageTime}</span>
        </div>
        <div class="message-content">${escapeHtml(message.message)}</div>
    `;
    
    // 添加到開頭
    messagesList.insertBefore(messageElement, messagesList.firstChild);
    
    // 添加淡入動畫
    messageElement.style.opacity = '0';
    messageElement.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        messageElement.style.transition = 'all 0.3s ease-out';
        messageElement.style.opacity = '1';
        messageElement.style.transform = 'translateY(0)';
    }, 10);
}

// 顯示訊息
function showMessage(text, type = 'success') {
    // 移除現有的訊息
    const existingMessage = document.querySelector('.success-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // 創建新訊息
    const message = document.createElement('div');
    message.className = 'success-message';
    message.textContent = text;
    
    // 根據類型設置樣式
    if (type === 'error') {
        message.style.background = '#e74c3c';
    }
    
    document.body.appendChild(message);
    
    // 3秒後自動移除
    setTimeout(() => {
        message.style.opacity = '0';
        message.style.transform = 'translateX(-50%) translateY(-20px)';
        setTimeout(() => {
            if (message.parentNode) {
                message.remove();
            }
        }, 300);
    }, 3000);
}

// 轉義HTML字符，防止XSS攻擊
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// 添加觸摸反饋效果
document.addEventListener('DOMContentLoaded', function() {
    // 為按鈕添加觸摸效果
    const buttons = document.querySelectorAll('button');
    
    buttons.forEach(button => {
        button.addEventListener('touchstart', function() {
            this.style.transform = 'scale(0.95)';
        });
        
        button.addEventListener('touchend', function() {
            this.style.transform = 'scale(1)';
        });
    });
    
    // 為輸入框添加焦點效果
    const inputs = document.querySelectorAll('input, textarea');
    
    inputs.forEach(input => {
        input.addEventListener('focus', function() {
            this.parentElement.style.transform = 'scale(1.02)';
        });
        
        input.addEventListener('blur', function() {
            this.parentElement.style.transform = 'scale(1)';
        });
    });
});

// 防止表單重複提交
let isSubmitting = false;

document.getElementById('submitMessage').addEventListener('click', function() {
    if (isSubmitting) {
        return;
    }
    
    isSubmitting = true;
    this.textContent = '送出中...';
    this.disabled = true;
    
    setTimeout(() => {
        isSubmitting = false;
        this.textContent = '送出留言';
        this.disabled = false;
    }, 2000);
});

// 添加鍵盤快捷鍵支持
document.addEventListener('keydown', function(e) {
    // Ctrl+Enter 或 Cmd+Enter 送出留言
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        const submitButton = document.getElementById('submitMessage');
        if (submitButton && !submitButton.disabled) {
            submitButton.click();
        }
    }
});

// 加入日曆功能
function addToCalendar() {
    // 婚禮詳情 - 使用香港時間 (UTC+8)
    const event = {
        title: 'Fiona & Fung 婚禮',
        start: '2025-11-22T16:30:00+08:00',
        end: '2025-11-22T23:00:00+08:00',
        location: '淺水灣ClubONE Repulse Bay',
        description: '誠摯邀請您參加我們的婚禮慶典\n\n時間：2025年11月22日 16:30-23:00\n地點：淺水灣ClubONE Repulse Bay\n\n期待您的到來！'
    };

    // 轉換為正確的日期時間格式
    const startDate = new Date(event.start);
    const endDate = new Date(event.end);
    
    // 轉換為 UTC 時間（用於 .ics 檔案）
    const icsStart = startDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const icsEnd = endDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    
    // 轉換為 Google Calendar 格式（YYYYMMDDTHHMMSSZ）
    const googleStart = startDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const googleEnd = endDate.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

    // 檢測設備類型
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    const isAndroid = /Android/.test(navigator.userAgent);
    
    if (isIOS) {
        // iOS 設備 - 使用標準 iCalendar 格式
        // 使用已定義的 event 物件中的時間
        const startDate = new Date(event.start);
        const endDate = new Date(event.end);
        
        // 格式化日期為 iCalendar 格式 (YYYYMMDDTHHMMSS)
        const formatICSDate = (date) => {
            return date.getFullYear() + 
                   String(date.getMonth() + 1).padStart(2, '0') + 
                   String(date.getDate()).padStart(2, '0') + 
                   'T' + 
                   String(date.getHours()).padStart(2, '0') + 
                   String(date.getMinutes()).padStart(2, '0') + 
                   String(date.getSeconds()).padStart(2, '0');
        };
        
        const startStr = formatICSDate(startDate);
        const endStr = formatICSDate(endDate);
        
        // 構建標準 iCalendar 內容
        const icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'BEGIN:VEVENT',
            `DTSTART:${startStr}`,
            `DTEND:${endStr}`,
            `SUMMARY:${event.title}`,
            `DESCRIPTION:${event.description.replace(/\n/g, '\\n')}`,
            `LOCATION:${event.location}`,
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\n');
        
        // 創建 data URL
        const calendarUrl = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(icsContent);
        
        // 嘗試打開 Apple 日曆
        window.location.href = calendarUrl;
        
        showMessage('正在開啟 Apple 日曆並加入活動...');
    } else if (isAndroid) {
        // Android 設備 - 使用 Google Calendar
        const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${googleStart}/${googleEnd}&location=${encodeURIComponent(event.location)}&details=${encodeURIComponent(event.description)}`;
        
        window.open(googleCalendarUrl, '_blank');
        showMessage('已打開 Google 日曆，請確認加入');
    } else {
        // 桌面設備 - 提供多種選擇
        const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${googleStart}/${googleEnd}&location=${encodeURIComponent(event.location)}&details=${encodeURIComponent(event.description)}`;
        
        // 創建 .ics 檔案下載
        const icsContent = `BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
URL:${window.location.href}
DTSTART:${icsStart}Z
DTEND:${icsEnd}Z
SUMMARY:${event.title}
DESCRIPTION:${event.description.replace(/\n/g, '\\n')}
LOCATION:${event.location}
END:VEVENT
END:VCALENDAR`;
        
        const blob = new Blob([icsContent], { type: 'text/calendar' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'wedding-event.ics';
        link.click();
        URL.revokeObjectURL(url);
        
        // 同時打開 Google Calendar
        window.open(googleCalendarUrl, '_blank');
        
        showMessage('已下載日曆檔案並打開 Google 日曆');
    }
}

// 開啟Google Maps功能
function openGoogleMaps() {
    const location = '淺水灣ClubONE Repulse Bay';
    const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`;
    
    // 在移動設備上嘗試打開原生地圖應用
    if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
        // iOS設備嘗試使用Apple Maps
        const appleMapsUrl = `maps://?q=${encodeURIComponent(location)}`;
        window.location.href = appleMapsUrl;
        
        // 如果Apple Maps無法打開，3秒後重定向到Google Maps
        setTimeout(() => {
            window.open(mapsUrl, '_blank');
        }, 3000);
    } else if (/Android/i.test(navigator.userAgent)) {
        // Android設備嘗試使用Google Maps應用
        const googleMapsAppUrl = `geo:0,0?q=${encodeURIComponent(location)}`;
        window.location.href = googleMapsAppUrl;
        
        // 如果Google Maps應用無法打開，3秒後重定向到網頁版
        setTimeout(() => {
            window.open(mapsUrl, '_blank');
        }, 3000);
    } else {
        // 桌面設備直接打開Google Maps網頁版
        window.open(mapsUrl, '_blank');
    }
    
    showMessage('正在開啟地圖應用...');
}
