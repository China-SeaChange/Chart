// script.js
(function() {
    let upperConfig = {
        title: 'AI 产业机遇 (利)',
        series1Name: '利 - 产业经济',
        series2Name: '利 - 社会民生',
        max: 150,
        dimensions: [
            { name: '生产效率', val1: 138, val2: 112 },
            { name: '创新能力', val1: 125, val2: 118 },
            { name: '经济增长', val1: 142, val2: 105 },
            { name: '医疗进步', val1: 108, val2: 97 },
            { name: '教育提升', val1: 95, val2: 126 }
        ]
    };

    let lowerConfig = {
        title: 'AI 产业风险 (弊)',
        series1Name: '弊 - 就业结构',
        series2Name: '弊 - 伦理安全',
        max: 150,
        dimensions: [
            { name: '失业风险', val1: 142, val2: 110 },
            { name: '隐私问题', val1: 135, val2: 95 },
            { name: '伦理挑战', val1: 138, val2: 82 },
            { name: '监管难度', val1: 108, val2: 90 },
            { name: '能源消耗', val1: 99, val2: 72 },
            { name: '安全威胁', val1: 68, val2: 55 }
        ]
    };

    const upperChart = echarts.init(document.getElementById('chart-upper'));
    const lowerChart = echarts.init(document.getElementById('chart-lower'));

    const fontFamilySelect = document.getElementById('fontFamilySelect');
    const baseFontSizeInput = document.getElementById('baseFontSize');
    const titleFontSizeInput = document.getElementById('titleFontSize');
    const baseFontSizeVal = document.getElementById('baseFontSizeVal');
    const titleFontSizeVal = document.getElementById('titleFontSizeVal');

    const copyUpperBtn = document.getElementById('copyUpperBtn');
    const copyLowerBtn = document.getElementById('copyLowerBtn');

    function loadLocalFonts() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        const testString = '测试字体 Test Font';
        const defaultFonts = [
            'Microsoft YaHei', 'SimSun', 'SimHei', 'KaiTi', 'FangSong', 
            'PingFang SC', 'Hiragino Sans GB', 'Microsoft JhengHei',
            'Arial', 'Times New Roman', 'Georgia', 'Verdana', 'Helvetica Neue',
            'Consolas', 'Courier New'
        ];
        
        const detectedFonts = new Set();
        const baseFonts = ['monospace', 'sans-serif', 'serif'];
        defaultFonts.forEach(font => detectedFonts.add(font));

        function detectFont(fontName) {
            ctx.font = `16px ${baseFonts[0]}, ${fontName}`;
            const baseWidth = ctx.measureText(testString).width;
            ctx.font = `16px ${fontName}, ${baseFonts[0]}`;
            const newWidth = ctx.measureText(testString).width;
            return baseWidth !== newWidth;
        }

        const fontList = [
            '微软雅黑', '宋体', '黑体', '楷体', '仿宋', '苹方', '冬青黑体', '微软正黑',
            '华康俪金黑', '思源黑体', '思源宋体', '方正粗黑宋', '汉仪旗黑', '站酷快乐体',
            'Arial', 'Times New Roman', 'Georgia', 'Verdana', 'Helvetica Neue',
            'Consolas', 'Courier New', 'Roboto', 'Open Sans', 'Lato', 'Montserrat'
        ];

        fontList.forEach(font => {
            if (detectFont(font) && !detectedFonts.has(font)) detectedFonts.add(font);
        });

        fontFamilySelect.innerHTML = '';
        Array.from(detectedFonts).sort().forEach(font => {
            const option = document.createElement('option');
            option.value = font;
            option.textContent = `${font} (${font})`;
            if (font === 'Microsoft YaHei' || font === '微软雅黑') option.selected = true;
            fontFamilySelect.appendChild(option);
        });
    }

    function updateFontLabels() {
        baseFontSizeVal.innerText = baseFontSizeInput.value + 'px';
        titleFontSizeVal.innerText = titleFontSizeInput.value + 'px';
    }
    baseFontSizeInput.addEventListener('input', updateFontLabels);
    titleFontSizeInput.addEventListener('input', updateFontLabels);
    updateFontLabels();

    function renderUpperDimList() {
        const container = document.getElementById('upperDimList');
        let html = '';
        upperConfig.dimensions.forEach((dim, idx) => {
            html += `<div class="dim-row" data-dim-index="${idx}">
                <input type="text" class="dim-name" data-index="${idx}" value="${escapeHtml(dim.name)}" placeholder="维度名">
                <input type="number" class="dim-val1" data-index="${idx}" value="${dim.val1}" step="1" min="-999" max="999">
                <input type="number" class="dim-val2" data-index="${idx}" value="${dim.val2}" step="1" min="-999" max="999">
                <button class="delete-dim" data-index="${idx}" title="删除维度">✕</button>
            </div>`;
        });
        container.innerHTML = html;
    }

    function renderLowerDimList() {
        const container = document.getElementById('lowerDimList');
        let html = '';
        lowerConfig.dimensions.forEach((dim, idx) => {
            html += `<div class="dim-row" data-dim-index="${idx}">
                <input type="text" class="dim-name" data-index="${idx}" value="${escapeHtml(dim.name)}" placeholder="维度名">
                <input type="number" class="dim-val1" data-index="${idx}" value="${dim.val1}" step="1" min="-999" max="999">
                <input type="number" class="dim-val2" data-index="${idx}" value="${dim.val2}" step="1" min="-999" max="999">
                <button class="delete-dim" data-index="${idx}" title="删除维度">✕</button>
            </div>`;
        });
        container.innerHTML = html;
    }

    function escapeHtml(unsafe) {
        return unsafe.replace(/[&<>"]/g, m => {
            if(m === '&') return '&amp;'; if(m === '<') return '&lt;'; if(m === '>') return '&gt;'; if(m === '"') return '&quot;'; return m;
        });
    }

    function syncUpperFromInputs() {
        const rows = document.querySelectorAll('#upperDimList .dim-row');
        rows.forEach((row, idx) => {
            if (idx < upperConfig.dimensions.length) {
                const nameInput = row.querySelector('.dim-name');
                const val1Input = row.querySelector('.dim-val1');
                const val2Input = row.querySelector('.dim-val2');
                if (nameInput) upperConfig.dimensions[idx].name = nameInput.value;
                if (val1Input) upperConfig.dimensions[idx].val1 = Number(val1Input.value) || 0;
                if (val2Input) upperConfig.dimensions[idx].val2 = Number(val2Input.value) || 0;
            }
        });
    }

    function syncLowerFromInputs() {
        const rows = document.querySelectorAll('#lowerDimList .dim-row');
        rows.forEach((row, idx) => {
            if (idx < lowerConfig.dimensions.length) {
                const nameInput = row.querySelector('.dim-name');
                const val1Input = row.querySelector('.dim-val1');
                const val2Input = row.querySelector('.dim-val2');
                if (nameInput) lowerConfig.dimensions[idx].name = nameInput.value;
                if (val1Input) lowerConfig.dimensions[idx].val1 = Number(val1Input.value) || 0;
                if (val2Input) lowerConfig.dimensions[idx].val2 = Number(val2Input.value) || 0;
            }
        });
    }

    function getFontSettings() {
        return {
            family: fontFamilySelect.value,
            baseSize: parseInt(baseFontSizeInput.value, 10),
            titleSize: parseInt(titleFontSizeInput.value, 10)
        };
    }

    function getUpperOption() {
        upperConfig.title = document.getElementById('upperTitle').value;
        upperConfig.series1Name = document.getElementById('upperSeries1Name').value;
        upperConfig.series2Name = document.getElementById('upperSeries2Name').value;
        upperConfig.max = Number(document.getElementById('upperMax').value) || 150;
        syncUpperFromInputs();
        const indicators = upperConfig.dimensions.map(d => ({ text: d.name, max: upperConfig.max }));
        const series1Values = upperConfig.dimensions.map(d => d.val1);
        const series2Values = upperConfig.dimensions.map(d => d.val2);
        const font = getFontSettings();

        return {
            color: ['#67F9D8', '#FFE434', '#56A3F1', '#FF917C'],
            title: {
                text: upperConfig.title, left: 'center', top: 5,
                textStyle: { fontSize: font.titleSize, fontFamily: font.family, fontWeight: 'bold', color: '#1f3a57' }
            },
            legend: { orient: 'horizontal', bottom: 5, left: 'center', itemWidth:20, itemHeight:10,
                textStyle: { fontSize: font.baseSize, fontFamily: font.family }
            },
            radar: [{
                indicator: indicators, center: ['50%','50%'], radius: '65%', startAngle:90, splitNumber:4, shape:'circle',
                axisName: { formatter: '【{value}】', color:'#000', fontSize: font.baseSize, fontFamily: font.family },
                splitArea: { areaStyle: { color: ['#77EADF','#26C3BE','#64AFE9','#428BD4'], shadowColor:'rgba(0,0,0,0.2)', shadowBlur:10 } },
                axisLine: { lineStyle: { color: 'rgba(211,253,250,0.8)' } },
                splitLine: { lineStyle: { color: 'rgba(211,253,250,0.8)' } }
            }],
            series: [
                {
                    type:'radar', emphasis:{lineStyle:{width:4}}, name:upperConfig.series1Name,
                    data:[{ value:series1Values, name:upperConfig.series1Name, lineStyle:{color:'#67F9D8',width:2},
                        areaStyle:null, symbol:'circle', symbolSize:6, label:{show:false} }]
                },
                {
                    type:'radar', emphasis:{lineStyle:{width:4}}, name:upperConfig.series2Name,
                    data:[{ value:series2Values, name:upperConfig.series2Name, lineStyle:{color:'#FFE434',width:2},
                        areaStyle:{color:'rgba(255,228,52,0.6)'}, symbol:'circle', symbolSize:6, label:{show:false} }]
                }
            ]
        };
    }

    function getLowerOption() {
        lowerConfig.title = document.getElementById('lowerTitle').value;
        lowerConfig.series1Name = document.getElementById('lowerSeries1Name').value;
        lowerConfig.series2Name = document.getElementById('lowerSeries2Name').value;
        lowerConfig.max = Number(document.getElementById('lowerMax').value) || 150;
        syncLowerFromInputs();
        const indicators = lowerConfig.dimensions.map(d => ({ text: d.name, max: lowerConfig.max }));
        const series1Values = lowerConfig.dimensions.map(d => d.val1);
        const series2Values = lowerConfig.dimensions.map(d => d.val2);
        const font = getFontSettings();

        return {
            color: ['#67F9D8', '#FFE434', '#56A3F1', '#FF917C'],
            title: {
                text: lowerConfig.title, left: 'center', top: 5,
                textStyle: { fontSize: font.titleSize, fontFamily: font.family, fontWeight: 'bold', color: '#1f3a57' }
            },
            legend: { orient: 'horizontal', bottom: 5, left: 'center', itemWidth:20, itemHeight:10,
                textStyle: { fontSize: font.baseSize, fontFamily: font.family }
            },
            radar: [{
                indicator: indicators, center: ['50%','50%'], radius: '65%',
                axisName: { formatter: '【{value}】', color:'#000', fontSize: font.baseSize, fontFamily: font.family },
                axisLine: { lineStyle: { color: 'rgba(150,150,150,0.3)' } },
                splitLine: { lineStyle: { color: 'rgba(150,150,150,0.2)' } }
            }],
            series: [
                {
                    type:'radar', radarIndex:0, name:lowerConfig.series1Name,
                    data:[{ value:series1Values, name:lowerConfig.series1Name, lineStyle:{type:'dashed',color:'#56A3F1',width:2},
                        symbol:'rect', symbolSize:12, areaStyle:null, label:{show:false} }]
                },
                {
                    type:'radar', radarIndex:0, name:lowerConfig.series2Name,
                    data:[{ value:series2Values, name:lowerConfig.series2Name, lineStyle:{color:'#FF917C',width:2},
                        symbol:'none', areaStyle:{ color: new echarts.graphic.RadialGradient(0.1,0.6,1,[
                            {color:'rgba(255,145,124,0.1)',offset:0},{color:'rgba(255,145,124,0.9)',offset:1}
                        ])}, label:{show:false} }]
                }
            ]
        };
    }

    function copyText(text, btn) {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
        
        btn.classList.add('success');
        btn.textContent = '✅ 复制成功';
        setTimeout(() => {
            btn.classList.remove('success');
            btn.textContent = btn.id === 'copyUpperBtn' ? '📋 复制上部图表代码' : '📋 复制下部图表代码';
        }, 1500);
    }

    copyUpperBtn.onclick = () => {
        const code = 'option = ' + JSON.stringify(getUpperOption(), null, 2) + ';';
        copyText(code, copyUpperBtn);
    };
    copyLowerBtn.onclick = () => {
        const code = 'option = ' + JSON.stringify(getLowerOption(), null, 2) + ';';
        copyText(code, copyLowerBtn);
    };

    function updateUpperChart() {
        upperChart.setOption(getUpperOption(), { notMerge: false });
    }
    function updateLowerChart() {
        lowerChart.setOption(getLowerOption(), { notMerge: false });
    }

    function refreshBoth() {
        updateUpperChart();
        updateLowerChart();
    }

    function bindEvents() {
        fontFamilySelect.addEventListener('change', refreshBoth);
        baseFontSizeInput.addEventListener('input', refreshBoth);
        titleFontSizeInput.addEventListener('input', refreshBoth);

        document.getElementById('upper-card').addEventListener('input', e => {
            if(['dim-name','dim-val1','dim-val2','upperSeries1Name','upperSeries2Name','upperTitle','upperMax'].some(c=>e.target.classList.contains(c)||e.target.id===c)) updateUpperChart();
        });
        document.getElementById('upper-card').addEventListener('click', e => {
            if(e.target.classList.contains('delete-dim')){
                const idx = e.target.dataset.index;
                upperConfig.dimensions.splice(idx,1); renderUpperDimList(); updateUpperChart();
            }
        });
        document.getElementById('addUpperDim').addEventListener('click', ()=>{
            upperConfig.dimensions.push({name:'新维度',val1:100,val2:80}); renderUpperDimList(); updateUpperChart();
        });

        document.getElementById('lower-card').addEventListener('input', e => {
            if(['dim-name','dim-val1','dim-val2','lowerSeries1Name','lowerSeries2Name','lowerTitle','lowerMax'].some(c=>e.target.classList.contains(c)||e.target.id===c)) updateLowerChart();
        });
        document.getElementById('lower-card').addEventListener('click', e => {
            if(e.target.classList.contains('delete-dim')){
                const idx = e.target.dataset.index;
                lowerConfig.dimensions.splice(idx,1); renderLowerDimList(); updateLowerChart();
            }
        });
        document.getElementById('addLowerDim').addEventListener('click', ()=>{
            lowerConfig.dimensions.push({name:'新维度',val1:100,val2:80}); renderLowerDimList(); updateLowerChart();
        });
    }

    function init() {
        loadLocalFonts();
        renderUpperDimList();
        renderLowerDimList();
        refreshBoth();
        window.addEventListener('resize', ()=>{ upperChart.resize(); lowerChart.resize(); });
    }

    bindEvents();
    init();
})();