// 游戏状态
let currentLevel = 0;
let stars = 0;
let currentPhase = 'A'; // 'A' or 'B'
let trainImages = [];
let testImageUrl = null;
let matchAnswers = {};
let level4Answers = {};

// 初始化
function init() {
    // 隐藏所有关卡，只显示开场
    document.getElementById('level1').style.display = 'none';
    document.getElementById('level2').style.display = 'none';
    document.getElementById('level3').style.display = 'none';
    document.getElementById('level4').style.display = 'none';
}

// 开始游戏
function startGame() {
    document.getElementById('openingScene').style.display = 'none';
    currentLevel = 1;
    updateLevelIndicator();
    document.getElementById('level1').style.display = 'block';
}

// 更新关卡指示器
function updateLevelIndicator() {
    const levelNames = {
        1: '关卡 1：侦探入学考试',
        2: '关卡 2：配对挑战',
        3: '关卡 3：AI训练',
        4: '关卡 4：最终挑战'
    };
    document.getElementById('levelText').textContent = levelNames[currentLevel];
}

// 更新能量星
function updateStars(count) {
    // 强制限制星星总数为 4 颗
    stars = Math.min(count, 4);
    
    for (let i = 1; i <= 4; i++) {
        const star = document.getElementById(`star${i}`);
        if (star) {
            star.classList.toggle('active', i <= stars);
        }
    }
}

// 点亮星星动画
function addStar() {
    updateStars(stars + 1);
}

// 第一关：单选题
function checkSingleAnswer(answer) {
    const options = document.querySelectorAll('.option-btn');
    options.forEach(opt => opt.disabled = true);
    
    const feedback = document.getElementById('level1Feedback');
    
    if (answer === 'B') {
        // 正确答案
        options.forEach(opt => {
            if (opt.dataset.answer === 'B') {
                opt.classList.add('correct');
            }
        });
        
        feedback.innerHTML = `
            <div class="success">
                <h4>✓ 正确！</h4>
                <p>眼睛提取特征就像AI用算法分析图片。你获得第一颗救援能量星！</p>
                <button class="btn btn-primary btn-large" onclick="goToLevel2()">继续下一关 →</button>
            </div>
        `;
        feedback.className = 'feedback success';
        if (stars < 1) {
            addStar();
        }
    } else {
        // 错误答案
        options.forEach(opt => {
            if (opt.dataset.answer === answer) {
                opt.classList.add('incorrect');
            } else if (opt.dataset.answer === 'B') {
                opt.classList.add('correct');
            }
        });
        
        feedback.innerHTML = `
            <div class="error">
                <h4>✗ 答案错误</h4>
                <p>正确答案是 B. 提取特征</p>
                <p>人类通过眼睛看到动物的形状、颜色、纹路，这就是提取特征的过程。</p>
                <button class="btn btn-primary btn-large" onclick="resetLevel1()">再试一次</button>
            </div>
        `;
        feedback.className = 'feedback error';
    }
}

function resetLevel1() {
    const options = document.querySelectorAll('.option-btn');
    options.forEach(opt => {
        opt.disabled = false;
        opt.classList.remove('correct', 'incorrect');
    });
    document.getElementById('level1Feedback').innerHTML = '';
}

// 进入第二关
function goToLevel2() {
    document.getElementById('level1').style.display = 'none';
    currentLevel = 2;
    updateLevelIndicator();
    document.getElementById('level2').style.display = 'block';
}

// 第二关：简化选择题
function selectSimpleAnswer(questionId, answer) {
    // 取消该题其他选项的选中状态
    const questionDiv = document.querySelector(`[data-question="${questionId}"]`).closest('.simple-question');
    const allOptions = questionDiv.querySelectorAll('.simple-option');
    allOptions.forEach(opt => opt.classList.remove('selected'));
    
    // 选中当前选项
    const selectedOption = questionDiv.querySelector(`[data-answer="${answer}"]`);
    if (selectedOption) {
        selectedOption.classList.add('selected');
    }
    
    // 保存答案
    matchAnswers[questionId] = answer;
    
    // 检查是否所有题都答完了
    checkMatchComplete();
}

function checkMatchComplete() {
    const requiredItems = ['q1', 'q2', 'q3'];
    const allAnswered = requiredItems.every(item => matchAnswers[item]);
    
    if (allAnswered) {
        document.getElementById('level2Submit').style.display = 'block';
    }
}

function submitMatchAnswers() {
    // 正确答案
    const correctAnswers = {
        q1: 'B',      // 人类的眼睛 → B. 摄像头和上传图片
        q2: 'C',      // 人类提取特征 → C. 算法程序
        q3: 'A'       // 人类大脑记忆库 → A. 数据库
    };
    
    // 检查答案
    let allCorrect = true;
    
    for (const questionId in matchAnswers) {
        const userAnswer = matchAnswers[questionId];
        const isCorrect = userAnswer === correctAnswers[questionId];
        
        if (!isCorrect) {
            allCorrect = false;
        }
        
        // 更新选项样式
        const questionDiv = document.querySelector(`[data-question="${questionId}"]`).closest('.simple-question');
        const allOptions = questionDiv.querySelectorAll('.simple-option');
        
        allOptions.forEach(opt => {
            const optAnswer = opt.dataset.answer;
            if (optAnswer === correctAnswers[questionId]) {
                opt.classList.remove('selected');
                opt.classList.add('correct');
            } else if (optAnswer === userAnswer && !isCorrect) {
                opt.classList.remove('selected');
                opt.classList.add('incorrect');
            }
        });
        
        // 显示结果
        const resultDiv = document.getElementById(`result_${questionId}`);
        if (isCorrect) {
            resultDiv.innerHTML = '✓ 正确！';
            resultDiv.className = 'question-result correct';
        } else {
            resultDiv.innerHTML = `✗ 正确答案是：${getSimpleAnswerText(correctAnswers[questionId])}`;
            resultDiv.className = 'question-result incorrect';
        }
    }
    
    const feedback = document.getElementById('level2Feedback');
    document.getElementById('level2Submit').style.display = 'none';
    
    if (allCorrect) {
        feedback.innerHTML = `
            <div class="success">
                <h4>完美！</h4>
                <p>你已经掌握了AI识别的三大法宝：输入图像、提取特征、搜索数据库。第二颗能量星点亮！</p>
                <button class="btn btn-primary btn-large" onclick="goToLevel3()">继续下一关 →</button>
            </div>
        `;
        feedback.className = 'feedback success';
        if (stars < 2) {
            addStar();
        }
    } else {
        feedback.innerHTML = `
            <div class="error">
                <h4>继续加油！</h4>
                <p>提示：想想人类和计算机分别是如何处理图像的</p>
                <button class="btn btn-primary btn-large" onclick="resetLevel2()">重新答题</button>
            </div>
        `;
        feedback.className = 'feedback error';
    }
}

function getSimpleAnswerText(answer) {
    const texts = {
        'A': 'A. 数据库',
        'B': 'B. 摄像头和上传图片',
        'C': 'C. 算法程序'
    };
    return texts[answer] || answer;
}

function resetLevel2() {
    // 重置所有选项
    const allOptions = document.querySelectorAll('.simple-option');
    allOptions.forEach(opt => {
        opt.classList.remove('selected', 'correct', 'incorrect');
    });
    
    // 重置所有结果
    const allResults = document.querySelectorAll('.question-result');
    allResults.forEach(result => {
        result.innerHTML = '';
        result.className = 'question-result';
    });
    
    // 重置答案
    matchAnswers = {};
    document.getElementById('level2Feedback').innerHTML = '';
    document.getElementById('level2Submit').style.display = 'none';
}

// 进入第三关
function goToLevel3() {
    document.getElementById('level2').style.display = 'none';
    currentLevel = 3;
    updateLevelIndicator();
    document.getElementById('level3').style.display = 'block';
}

// 第三关：AI训练
function startPhaseA() {
    document.getElementById('phaseSelect').style.display = 'none';
    document.getElementById('uploadArea').style.display = 'block';
    document.querySelector('.upload-zone .hint').textContent = '（素材包A需要5张图片）';
}

function startPhaseB() {
    document.getElementById('phaseSelect').style.display = 'none';
    document.getElementById('uploadArea').style.display = 'block';
    document.querySelector('.upload-zone .hint').textContent = '（素材包B需要6张以上图片）';
}

// 处理图片上传
function handleImageUpload(event) {
    const files = Array.from(event.target.files);
    
    // 根据当前阶段验证图片数量
    if (currentPhase === 'A' && files.length !== 5) {
        alert('素材包A需要上传5张图片！');
        return;
    }
    
    if (currentPhase === 'B' && files.length < 6) {
        alert('素材包B需要上传6张以上图片！');
        return;
    }
    
    // 读取图片
    trainImages = files.map(file => ({
        name: file.name,
        url: URL.createObjectURL(file)
    }));
    
    // 显示预览
    displayImages();
}

function displayImages() {
    const uploadZone = document.getElementById('uploadZone');
    const previewArea = document.getElementById('previewArea');
    const imageGrid = document.getElementById('imageGrid');
    const packageTypeBadge = document.getElementById('packageTypeBadge');
    
    // 设置素材包类型
    if (currentPhase === 'A') {
        packageTypeBadge.innerHTML = '📦 素材包A - 单一数据（正面照）';
        packageTypeBadge.className = 'package-type-badge type-a';
    } else {
        packageTypeBadge.innerHTML = '📦 素材包B - 多样数据（多角度）';
        packageTypeBadge.className = 'package-type-badge type-b';
    }
    
    uploadZone.style.display = 'none';
    previewArea.style.display = 'block';
    
    // 显示图片网格
    imageGrid.innerHTML = trainImages.map(img => `
        <div class="image-item">
            <img src="${img.url}" alt="${img.name}">
        </div>
    `).join('');
}

// 开始训练
function startTraining() {
    const previewArea = document.getElementById('previewArea');
    const trainingAnimation = document.getElementById('trainingAnimation');
    const trainingText = document.getElementById('trainingText');
    const featureTags = document.getElementById('featureTags');
    
    previewArea.style.display = 'none';
    trainingAnimation.style.display = 'block';
    featureTags.innerHTML = '';
    
    let features;
    
    if (currentPhase === 'A') {
        // 切分成细颗粒度的词汇块
        features = ['大', '竖立', '耳朵', '长', '管状', '鼻子', '小', '眼睛', '浅灰', '褐色', '毛发', '正面', '视角'];
    } else {
        // 素材包B的核心特征词汇
        features = ['长', '管状', '鼻子', '大', '竖立', '耳朵', '弓形', '背部', '稀疏', '毛发', '稳定', '轮廓', '多角度', '各种', '背景', '不同', '表情', '多种', '姿势'];
    }
    
    let featureIndex = 0;
    
    function animateFeatures() {
        if (featureIndex < features.length) {
            trainingText.textContent = currentPhase === 'B' 
                ? `正在提取核心词汇：${features[featureIndex]}`
                : `正在提取词汇：${features[featureIndex]}`;
            
            const tag = document.createElement('div');
            tag.className = currentPhase === 'B' ? 'feature-tag highlight' : 'feature-tag';
            tag.textContent = features[featureIndex];
            featureTags.appendChild(tag);
            
            featureIndex++;
            // 词汇块多，稍微加快一点速度
            setTimeout(animateFeatures, 300);
        } else {
            trainingText.textContent = '训练完成！';
            
            setTimeout(() => {
                trainingAnimation.style.display = 'none';
                showTrainComplete(features);
            }, 800);
        }
    }
    
    setTimeout(animateFeatures, 500);
}

function showTrainComplete(features) {
    const trainComplete = document.getElementById('trainComplete');
    const completeMessage = document.getElementById('completeMessage');
    const featureList = document.getElementById('featureList');
    
    trainComplete.style.display = 'block';
    
    if (currentPhase === 'A') {
        completeMessage.textContent = '模型训练完成！AI已记住正面土豚的特征';
    } else {
        completeMessage.textContent = '模型训练完成！AI学到了土豚的核心特征';
    }
    
    featureList.innerHTML = features.map(f => `<span>${f}</span>`).join('');
}

// 检验模型
function goToTest() {
    document.getElementById('trainComplete').style.display = 'none';
    document.getElementById('testArea').style.display = 'block';
}

// 处理测试图片上传
function handleTestImageUpload(event) {
    const file = event.target.files[0];
    if (file) {
        testImageUrl = URL.createObjectURL(file);
        window.testFileName = file.name;
        
        const testUploadZone = document.getElementById('testUploadZone');
        const testPreview = document.getElementById('testPreview');
        const testImage = document.getElementById('testImage');
        
        testUploadZone.style.display = 'none';
        testPreview.style.display = 'block';
        testImage.src = testImageUrl;
    }
}

// 开始识别
function startRecognition() {
    const isSeen = isImageInTrainingSet(window.testFileName || '');
    const testPreview = document.getElementById('testPreview');
    const resultDisplay = document.getElementById('resultDisplay');
    const resultCard = document.getElementById('resultCard');
    const resultIcon = document.getElementById('resultIcon');
    const resultLabel = document.getElementById('resultLabel');
    const resultConfidence = document.getElementById('resultConfidence');
    const resultExplanation = document.getElementById('resultExplanation');
    
    testPreview.style.display = 'none';
    resultDisplay.style.display = 'block';
    
    resultCard.classList.remove('error', 'success');
    
    if (currentPhase === 'A') {
        if (isSeen) {
            resultCard.classList.add('success');
            resultIcon.textContent = '✅';
            resultLabel.textContent = '识别成功！这是土豚';
            resultConfidence.textContent = '98%';
            resultExplanation.innerHTML = `<p style="color: var(--accent-color);">✨ 匹配特征：大耳朵、长鼻子</p>`;
        } else {
            resultCard.classList.add('error');
            resultIcon.textContent = '❌';
            resultLabel.textContent = '识别失败：无法识别';
            resultConfidence.textContent = '25%';
            resultExplanation.innerHTML = `<p style="color: #ff7675;">💡 提示：素材包A缺乏多角度数据</p>`;
        }
        
        // 显示进入素材包B训练按钮
        setTimeout(() => {
            document.getElementById('nextPhase').style.display = 'block';
            
            // 添加再次检验按钮（先检查是否已存在）
            let retryBtn = document.getElementById('retryBtnA');
            if (!retryBtn) {
                retryBtn = document.createElement('button');
                retryBtn.id = 'retryBtnA';
                retryBtn.className = 'btn btn-secondary';
                retryBtn.textContent = '🔄 再次检验';
                retryBtn.style.marginRight = '10px';
                retryBtn.onclick = function() {
                    resetTestArea();
                };
                document.getElementById('nextPhase').insertBefore(retryBtn, document.getElementById('nextPhase').firstChild);
            }
        }, 800);
    } else {
        resultCard.classList.add('success');
        resultIcon.textContent = '✅';
        resultLabel.textContent = '识别成功！这是土豚';
        resultConfidence.textContent = isSeen ? '99%' : '96%';
        resultExplanation.innerHTML = `<p style="color: var(--accent-color);">✨ ${isSeen ? '完美匹配训练数据' : '已具备泛化识别能力'}</p>`;
        
        // 显示进入第四关按钮
        setTimeout(() => {
            document.getElementById('toLevel4').style.display = 'block';
            
            // 确保只在第一次通关素材包B时加第三颗星
            if (stars < 3) {
                addStar(); // 第三颗星
            }
            
            // 添加再次检验按钮（先检查是否已存在）
            let retryBtn = document.getElementById('retryBtnB');
            if (!retryBtn) {
                retryBtn = document.createElement('button');
                retryBtn.id = 'retryBtnB';
                retryBtn.className = 'btn btn-secondary';
                retryBtn.textContent = '🔄 再次检验';
                retryBtn.style.marginRight = '10px';
                retryBtn.onclick = function() {
                    resetTestArea();
                };
                document.getElementById('toLevel4').insertBefore(retryBtn, document.getElementById('toLevel4').firstChild);
            }
        }, 800);
    }
}

// 检查图片是否在训练集中
function isImageInTrainingSet(fileName) {
    return trainImages.some(img => img.name === fileName);
}

// 重置检验区域（再次检验）
function resetTestArea() {
    document.getElementById('resultDisplay').style.display = 'none';
    document.getElementById('testPreview').style.display = 'none';
    document.getElementById('testUploadZone').style.display = 'block';
    document.getElementById('nextPhase').style.display = 'none';
    document.getElementById('toLevel4').style.display = 'none';
    testImageUrl = null;
    window.testFileName = null;
    
    // 清空文件输入
    document.getElementById('testImageUpload').value = '';
}

// 重置检验区域（素材包B再次检验）
function resetTestAreaForB() {
    document.getElementById('resultDisplay').style.display = 'none';
    document.getElementById('testPreview').style.display = 'none';
    document.getElementById('testUploadZone').style.display = 'block';
    document.getElementById('toLevel4').style.display = 'none';
    testImageUrl = null;
    window.testFileName = null;
    
    // 清空文件输入
    document.getElementById('testImageUpload').value = '';
}

// 训练素材包B
function goToPhaseB() {
    currentPhase = 'B';
    trainImages = [];
    testImageUrl = null;
    
    // 重置界面
    document.getElementById('resultDisplay').style.display = 'none';
    document.getElementById('nextPhase').style.display = 'none';
    document.getElementById('testArea').style.display = 'none';
    document.getElementById('trainComplete').style.display = 'none';
    document.getElementById('testPreview').style.display = 'none';
    document.getElementById('testUploadZone').style.display = 'block';
    document.getElementById('previewArea').style.display = 'none';
    document.getElementById('imageGrid').innerHTML = '';
    
    // 更新阶段选择
    const phaseA = document.getElementById('phaseA');
    const phaseB = document.getElementById('phaseB');
    phaseA.style.opacity = 0.5;
    phaseB.style.opacity = 1;
    phaseB.classList.add('active');
    phaseA.classList.remove('active');
    
    // 重置文件上传输入框
    document.getElementById('imageUpload').value = '';
    
    // 显示上传区域
    document.getElementById('uploadZone').style.display = 'block';
    document.getElementById('phaseSelect').style.display = 'flex';
    document.getElementById('uploadArea').style.display = 'block';
    document.querySelector('.upload-zone .hint').textContent = '（素材包B需要6张以上图片）';
}

// 进入第四关
function goToLevel4() {
    document.getElementById('level3').style.display = 'none';
    currentLevel = 4;
    updateLevelIndicator();
    
    // 重置第四关的答案
    level4Answers = {};
    
    // 移除可能存在的提交按钮
    const existingBtn = document.getElementById('submitAllBtn');
    if (existingBtn) {
        existingBtn.remove();
    }
    
    // 重置所有单选题的选项状态
    const allLevel4Options = document.querySelectorAll('#level4Questions .option-btn');
    allLevel4Options.forEach(opt => {
        opt.disabled = false;
        opt.classList.remove('correct', 'incorrect');
    });
    
    // 重置开放题文本框
    document.getElementById('essayAnswer').value = '';
    
    // 隐藏通关结果遮罩层
    document.getElementById('resultOverlay').style.display = 'none';
    
    document.getElementById('level4').style.display = 'block';
    console.log('进入第四关，已重置所有状态');
}

// 第四关：综合问答
function checkLevel4Answer(question, answer) {
    console.log('选择问题:', question, '答案:', answer);
    
    // 获取问题区域
    const questionDiv = document.getElementById(`question_${question}`);
    if (!questionDiv) {
        console.error('问题区域未找到:', question);
        return;
    }
    
    // 定义正确答案
    const correctAnswers = {
        'q1': 'C',
        'q2': 'A'
    };
    const correctAns = correctAnswers[question];
    
    // 禁用该题所有选项
    const options = questionDiv.querySelectorAll('.option-btn');
    options.forEach(opt => opt.disabled = true);
    
    // 保存答案
    level4Answers[question] = answer;
    
    // 标记正确/错误
    if (answer === correctAns) {
        options.forEach(opt => {
            if (opt.dataset.answer === correctAns) {
                opt.classList.add('correct');
            }
        });
        console.log(`问题 ${question} 回答正确`);
    } else {
        options.forEach(opt => {
            if (opt.dataset.answer === answer) {
                opt.classList.add('incorrect');
            } else if (opt.dataset.answer === correctAns) {
                opt.classList.add('correct');
            }
        });
    }
    
    // 检查是否所有问题都已回答
    checkAllAnswered();
}

function checkAllAnswered() {
    const q1Answered = level4Answers['q1'] !== undefined;
    const q2Answered = level4Answers['q2'] !== undefined;
    const essayAnswered = level4Answers['essay'] !== undefined && level4Answers['essay'].length > 0;
    
    console.log('检查答题状态:', { q1Answered, q2Answered, essayAnswered, level4Answers });
    
    if (q1Answered && q2Answered && essayAnswered) {
        // 显示提交按钮（在问题区域下方）
        if (!document.getElementById('submitAllBtn')) {
            const submitBtn = document.createElement('button');
            submitBtn.id = 'submitAllBtn';
            submitBtn.className = 'btn btn-success btn-large';
            submitBtn.textContent = '✅ 提交所有答案';
            submitBtn.onclick = submitAllAnswers;
            submitBtn.style.marginTop = '20px';
            submitBtn.style.display = 'block';
            document.getElementById('level4Questions').appendChild(submitBtn);
        } else {
            document.getElementById('submitAllBtn').style.display = 'block';
        }
    } else {
        // 如果条件不满足，隐藏提交按钮
        const submitBtn = document.getElementById('submitAllBtn');
        if (submitBtn) {
            submitBtn.style.display = 'none';
        }
    }
}

function checkEssayInput() {
    const essayAnswer = document.getElementById('essayAnswer').value.trim();
    if (essayAnswer.length > 0) {
        level4Answers['essay'] = essayAnswer;
    } else {
        delete level4Answers['essay'];
    }
    checkAllAnswered();
}

function submitAllAnswers() {
    // 第四关通关，增加最后一颗星（第四颗）
    // 检查是否已经加过这颗星，防止重复点击
    if (stars < 4) {
        addStar();
    }

    // 更新结算页面的星星数字
    const finalCountElem = document.getElementById('finalStarCount');
    if (finalCountElem) {
        finalCountElem.textContent = stars;
    }
    
    // 更新结算页面的星星视觉状态
    const starElements = document.querySelectorAll('#finalStars .star');
    starElements.forEach((star, index) => {
        if (index < stars) {
            star.classList.add('active');
            star.style.opacity = '1';
            star.style.transform = 'scale(1.2)';
        } else {
            star.classList.remove('active');
            star.style.opacity = '0.3';
            star.style.transform = 'scale(1)';
        }
    });
    
    // 隐藏提交按钮
    const submitBtn = document.getElementById('submitAllBtn');
    if (submitBtn) {
        submitBtn.style.display = 'none';
    }
    
    // 显示通关结果遮罩层
    const overlay = document.getElementById('resultOverlay');
    if (overlay) {
        overlay.style.display = 'flex';
        // 确保滚动到顶部
        overlay.scrollTop = 0;
    }
    
    // 锁定页面滚动
    document.body.style.overflow = 'hidden';
}

// 重置游戏
function resetGame() {
    currentLevel = 0;
    stars = 0;
    currentPhase = 'A';
    trainImages = [];
    testImageUrl = null;
    matchAnswers = {};
    level4Answers = {};
    
    // 重置星星
    updateStars(0);
    
    // 恢复页面滚动
    document.body.style.overflow = 'auto';
    
    // 显示开场
    document.getElementById('openingScene').style.display = 'block';
    document.getElementById('level1').style.display = 'none';
    document.getElementById('level2').style.display = 'none';
    document.getElementById('level3').style.display = 'none';
    document.getElementById('level4').style.display = 'none';
    
    // 重置第三关界面
    document.getElementById('phaseSelect').style.display = 'flex';
    document.getElementById('uploadArea').style.display = 'none';
    document.getElementById('previewArea').style.display = 'none';
    document.getElementById('trainingAnimation').style.display = 'none';
    document.getElementById('trainComplete').style.display = 'none';
    document.getElementById('testArea').style.display = 'none';
    document.getElementById('resultDisplay').style.display = 'none';
    document.getElementById('nextPhase').style.display = 'none';
    document.getElementById('toLevel4').style.display = 'none';
    
    // 重置阶段选择
    const phaseA = document.getElementById('phaseA');
    const phaseB = document.getElementById('phaseB');
    phaseA.style.opacity = 1;
    phaseB.style.opacity = 0.5;
    phaseA.classList.add('active');
    phaseB.classList.remove('active');
    
    // 移除动态创建的提交按钮
    const submitBtn = document.getElementById('submitAllBtn');
    if (submitBtn) {
        submitBtn.remove();
    }
}

// 页面加载完成后初始化
window.addEventListener('load', init);