const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');

const PORT = process.env.PORT || 8080;
const GROQ_API_KEY = process.env.GROQ_API_KEY || '';

// MIME types
const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json'
};

// 抓取網頁內容
function fetchUrl(url) {
  return new Promise((resolve, reject) => {
    const protocol = url.startsWith('https') ? https : http;

    const options = {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'zh-TW,zh;q=0.9,en;q=0.8'
      }
    };

    protocol.get(url, options, (res) => {
      // 處理重定向
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        fetchUrl(res.headers.location).then(resolve).catch(reject);
        return;
      }

      let data = '';
      res.setEncoding('utf8');
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve(data));
      res.on('error', reject);
    }).on('error', reject);
  });
}

// 從 HTML 中提取文字內容
function extractTextFromHtml(html) {
  // 移除 script 和 style 標籤
  let text = html.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '');
  text = text.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');

  // 移除 HTML 標籤
  text = text.replace(/<[^>]+>/g, ' ');

  // 解碼 HTML entities
  text = text.replace(/&nbsp;/g, ' ');
  text = text.replace(/&amp;/g, '&');
  text = text.replace(/&lt;/g, '<');
  text = text.replace(/&gt;/g, '>');
  text = text.replace(/&quot;/g, '"');
  text = text.replace(/&#(\d+);/g, (_, num) => String.fromCharCode(num));

  // 清理多餘空白
  text = text.replace(/\s+/g, ' ').trim();

  return text;
}

// 提取標題
function extractTitle(html) {
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  return titleMatch ? titleMatch[1].trim() : '';
}

// 從 HTML 提取 meta 資訊（用於動態載入的網站）
function extractMetaInfo(html) {
  const result = {
    ogDescription: '',
    metaDescription: '',
    ogTitle: ''
  };

  // 解碼 HTML entities
  const decodeHtml = (str) => {
    return str
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ');
  };

  // og:description（通常包含新聞摘要）- 支援多種格式
  const ogDescPatterns = [
    /<meta[^>]*property\s*=\s*["']og:description["'][^>]*content\s*=\s*["']([^"']+)["']/i,
    /<meta[^>]*content\s*=\s*["']([^"']+)["'][^>]*property\s*=\s*["']og:description["']/i,
    /<meta\s+property="og:description"\s+content="([^"]+)"/i,
    /<meta\s+content="([^"]+)"\s+property="og:description"/i
  ];

  for (const pattern of ogDescPatterns) {
    const match = html.match(pattern);
    if (match && match[1]) {
      result.ogDescription = decodeHtml(match[1]);
      break;
    }
  }

  // meta description
  const metaDescPatterns = [
    /<meta[^>]*name\s*=\s*["']description["'][^>]*content\s*=\s*["']([^"']+)["']/i,
    /<meta[^>]*content\s*=\s*["']([^"']+)["'][^>]*name\s*=\s*["']description["']/i
  ];

  for (const pattern of metaDescPatterns) {
    const match = html.match(pattern);
    if (match && match[1]) {
      result.metaDescription = decodeHtml(match[1]);
      break;
    }
  }

  // og:title
  const ogTitlePatterns = [
    /<meta[^>]*property\s*=\s*["']og:title["'][^>]*content\s*=\s*["']([^"']+)["']/i,
    /<meta[^>]*content\s*=\s*["']([^"']+)["'][^>]*property\s*=\s*["']og:title["']/i
  ];

  for (const pattern of ogTitlePatterns) {
    const match = html.match(pattern);
    if (match && match[1]) {
      result.ogTitle = decodeHtml(match[1]);
      break;
    }
  }

  return result;
}

// 分析新聞內容
function analyzeNews(text, title, personName) {
  const result = {
    person: personName || '',  // 優先使用使用者指定的人物名稱
    event: '',
    victim: '',
    context: '',
    title: title
  };

  // 過濾常見非人名詞彙
  const excludeWords = ['記者', '網友', '民眾', '粉絲', '大家', '對方', '自己', '我們', '他們', '公司', '政府', '媒體', '社會', '事件', '問題', '情況', '時候', '方面', '部分', '內容', '影片', '照片', '新聞', '報導', '今日', '昨日', '今天', '昨天', '日前', '近日', '首度', '再度', '終於', '竟然', '直接', '公開', '私下', '突然', '立刻', '隨即', '隨後', '接著', '最後', '最新', '獨家', '快訊', '更新', '完整', '詳細', '相關', '其他', '所有', '全部', '這個', '那個', '什麼', '如何', '為何', '為什麼', '曝光', '爆料', '驚爆', '直擊', '目擊', '證實', '否認', '坦承', '透露', '表示', '指出', '強調', '認為', '覺得', '希望', '期待', '感謝', '抱歉', '道歉', '致歉', '回應', '說明', '解釋', '澄清'];

  const foundPersons = [];

  // 1. 優先從標題提取人名（最準確）
  // 標題開頭的人名
  const titleStartMatch = title.match(/^([A-Za-z]+|[\u4e00-\u9fa5]{2,4})/);
  if (titleStartMatch) {
    const name = titleStartMatch[1];
    if (!excludeWords.includes(name) && name.length >= 2) {
      foundPersons.push(name);
    }
  }

  // 標題中「某某某 + 動詞」模式
  const titlePatterns = [
    /([A-Za-z]+[\u4e00-\u9fa5]{2,3})/g,  // 英文名+中文名，如「Ella陳嘉樺」
    /([A-Za-z]{2,})/g,  // 純英文名
    /([\u4e00-\u9fa5]{2,4})(遭|被|挨|爆|認|坦|道歉|致歉|回應|發文|PO文|po文|怒|哭|淚|崩潰|認了|婚變|離婚|分手|出軌|外遇)/g,
  ];

  for (const pattern of titlePatterns) {
    let match;
    while ((match = pattern.exec(title)) !== null) {
      const name = match[1];
      if (name && name.length >= 2 && !excludeWords.includes(name) && !foundPersons.includes(name)) {
        foundPersons.push(name);
      }
    }
  }

  // 2. 從內文提取（如果標題沒找到足夠的人名）
  if (foundPersons.length < 2) {
    const contentPatterns = [
      /藝人([A-Za-z]*[\u4e00-\u9fa5]{2,4})/g,
      /歌手([A-Za-z]*[\u4e00-\u9fa5]{2,4})/g,
      /演員([A-Za-z]*[\u4e00-\u9fa5]{2,4})/g,
      /主持人([A-Za-z]*[\u4e00-\u9fa5]{2,4})/g,
      /網紅([A-Za-z]*[\u4e00-\u9fa5]{2,4})/g,
      /YouTuber([A-Za-z]*[\u4e00-\u9fa5]{2,4})/g,
      /([A-Za-z]+)[（(]([\u4e00-\u9fa5]{2,4})[)）]/g,  // 英文名（中文名）
    ];

    for (const pattern of contentPatterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const name = match[2] || match[1];
        if (name && name.length >= 2 && !excludeWords.includes(name) && !foundPersons.includes(name)) {
          foundPersons.push(name);
        }
      }
    }
  }

  // 如果使用者已指定人物，直接使用
  if (personName) {
    result.person = personName;
    console.log('使用指定的人物:', personName);
  } else {
    result.person = foundPersons.slice(0, 3).join('、') || '（無法識別，請手動填寫）';
    console.log('提取到的人物:', foundPersons);
  }

  // 提取事件描述
  const eventPatterns = [
    /因(為)?「?([^」，。]{10,80})」?(道歉|致歉|表示歉意)/,
    /就「?([^」，。]{10,80})」?(一事|事件)?(道歉|致歉)/,
    /對於「?([^」，。]{10,80})」?(深感抱歉|表示歉意|致歉)/,
    /針對「?([^」，。]{10,80})」?(道歉|回應|說明)/,
    /「([^」]{10,80})」[^，。]*引(發|起)(爭議|批評|不滿)/,
    /發表「?([^」，。]{10,80})」?[^，。]*(言論|發言)[^，。]*(引發|遭到|被批)/
  ];

  for (const pattern of eventPatterns) {
    const match = text.match(pattern);
    if (match) {
      result.event = (match[2] || match[1]).trim();
      break;
    }
  }

  // 如果沒找到，嘗試從標題提取
  if (!result.event && title) {
    result.event = title.replace(/[｜|]/g, ' ').trim();
  }

  if (!result.event) {
    result.event = '（請根據新聞內容填寫事件經過）';
  }

  // 提取受影響對象
  const victimPatterns = [
    /向([^，。]{2,20})(道歉|致歉)/,
    /對([^，。]{2,20})(造成|帶來)(傷害|影響|不便)/,
    /讓([^，。]{2,20})(感到|覺得)(不舒服|受傷|不滿)/,
    /(受害者|當事人|粉絲|網友|民眾|觀眾|消費者)/
  ];

  for (const pattern of victimPatterns) {
    const match = text.match(pattern);
    if (match) {
      result.victim = match[1].trim();
      break;
    }
  }

  if (!result.victim) {
    result.victim = '社會大眾及相關當事人';
  }

  // 提取背景脈絡
  const contextPatterns = [
    /因為(自己)?([^，。]{5,50})(，|。)/,
    /由於([^，。]{5,50})(，|。)/,
    /事後([^，。]{10,80})(，|。)/
  ];

  for (const pattern of contextPatterns) {
    const match = text.match(pattern);
    if (match) {
      result.context = (match[2] || match[1]).trim();
      break;
    }
  }

  if (!result.context) {
    result.context = '身為公眾人物未能謹慎發言';
  }

  return result;
}

// 使用 Groq API 生成道歉文
async function generateApologyWithAI(newsContent, personName, title) {
  if (!GROQ_API_KEY) {
    throw new Error('未設定 GROQ_API_KEY 環境變數');
  }

  const prompt = `你是一位專業的公關顧問。請根據以下新聞內容，為公眾人物「${personName}」撰寫一篇教科書式的道歉文。

新聞標題：${title}

新聞內容摘要：
${newsContent}

請依照以下格式撰寫一篇真誠的道歉文：
1. 開頭明確說明要向誰道歉
2. 具體描述自己做錯了什麼事
3. 承認問題所在，解釋為何這是錯的
4. 反省身為公眾人物的責任
5. 表達具體的改進承諾
6. 真誠簡潔的結尾

要求：
- 使用繁體中文
- 道歉內容要具體，不可空泛
- 語氣要真誠，不要有辯解或找藉口的感覺
- 不要使用模板化的語言，要針對這個具體事件撰寫
- 最後署名為「${personName}」

請直接輸出道歉文全文，不要加任何標題、說明或分析。`;

  const response = await new Promise((resolve, reject) => {
    const postData = JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        {
          role: 'user',
          content: prompt
        }
      ],
      temperature: 0.7,
      max_tokens: 1024
    });

    const options = {
      hostname: 'api.groq.com',
      path: '/openai/v1/chat/completions',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`
      }
    };

    const req = https.request(options, (res) => {
      const chunks = [];
      res.on('data', chunk => chunks.push(chunk));
      res.on('end', () => {
        try {
          const buffer = Buffer.concat(chunks);
          const data = buffer.toString('utf8');
          resolve(JSON.parse(data));
        } catch (e) {
          reject(new Error('API 回應解析失敗: ' + e.message));
        }
      });
    });

    req.on('error', reject);
    req.write(postData);
    req.end();
  });

  if (response.error) {
    throw new Error(response.error.message || 'Groq API 錯誤');
  }

  if (!response.choices || !response.choices[0]?.message?.content) {
    throw new Error('API 未返回有效內容');
  }

  return response.choices[0].message.content;
}

// 處理 API 請求
async function handleApiRequest(req, res) {
  // 分析新聞 API
  if (req.method === 'POST' && req.url === '/api/analyze-news') {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', async () => {
      try {
        const body = Buffer.concat(chunks).toString();
        const { url, personName } = JSON.parse(body);

        if (!url) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: '請提供新聞連結' }));
          return;
        }

        console.log(`正在分析新聞: ${url}`);
        console.log(`指定公眾人物: ${personName || '未指定'}`);

        // 抓取網頁內容
        const html = await fetchUrl(url);
        const title = extractTitle(html);
        const text = extractTextFromHtml(html);

        // 提取 meta 資訊（用於動態載入的網站）
        const metaInfo = extractMetaInfo(html);

        // 調試輸出
        console.log(`HTML 長度: ${html.length} 字元`);
        console.log(`標題: ${title || '(無)'}`);
        console.log(`og:title: ${metaInfo.ogTitle || '(無)'}`);
        console.log(`og:description: ${metaInfo.ogDescription ? metaInfo.ogDescription.substring(0, 100) + '...' : '(無)'}`);
        console.log(`meta description: ${metaInfo.metaDescription ? metaInfo.metaDescription.substring(0, 100) + '...' : '(無)'}`);
        console.log(`提取文字長度: ${text.length} 字元`);

        // 使用可用的最佳內容
        let newsContent = metaInfo.ogDescription || metaInfo.metaDescription || text.substring(0, 500);
        let newsTitle = metaInfo.ogTitle || title;

        // 如果還是沒有內容，使用標題作為事件描述
        if (!newsContent || newsContent.length < 20) {
          newsContent = newsTitle;
        }

        // 使用 meta 資訊補充內容
        let enrichedText = newsContent || text;

        console.log(`最終內容長度: ${enrichedText.length} 字元`);

        // 分析新聞，傳入使用者指定的人物名稱
        const analysis = analyzeNews(enrichedText, newsTitle, personName);

        // 加入新聞內容供 AI 生成使用
        analysis.newsContent = newsContent;
        analysis.title = newsTitle;

        // 如果事件摘要是預設值，嘗試使用新聞內容
        if (analysis.event.includes('請根據新聞') && newsContent && newsContent.length > 20) {
          analysis.event = newsContent;
        }

        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify(analysis));

      } catch (error) {
        console.error('分析錯誤:', error.message);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '無法分析此新聞連結: ' + error.message }));
      }
    });
    return true;
  }

  // 使用 AI 生成道歉文 API
  if (req.method === 'POST' && req.url === '/api/generate-apology') {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', async () => {
      try {
        const body = Buffer.concat(chunks).toString();
        const { newsContent, personName, title } = JSON.parse(body);

        if (!newsContent || !personName) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: '請提供新聞內容和公眾人物名稱' }));
          return;
        }

        console.log(`正在為 ${personName} 生成道歉文...`);

        // 使用 Gemini API 生成道歉文
        const apology = await generateApologyWithAI(newsContent, personName, title);

        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify({ apology }));

      } catch (error) {
        console.error('生成道歉文錯誤:', error.message);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: '生成道歉文失敗: ' + error.message }));
      }
    });
    return true;
  }

  return false;
}

// 建立伺服器
const server = http.createServer(async (req, res) => {
  // 處理 CORS preflight
  if (req.method === 'OPTIONS') {
    res.writeHead(200, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    });
    res.end();
    return;
  }

  // 處理 API 請求
  if (await handleApiRequest(req, res)) {
    return;
  }

  // 處理靜態檔案
  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = path.join(__dirname, filePath);

  const ext = path.extname(filePath);
  const contentType = mimeTypes[ext] || 'text/plain';

  fs.readFile(filePath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404);
        res.end('404 Not Found');
      } else {
        res.writeHead(500);
        res.end('Server Error');
      }
    } else {
      res.writeHead(200, { 'Content-Type': contentType + '; charset=utf-8' });
      res.end(content);
    }
  });
});

server.listen(PORT, () => {
  console.log(`[OK] 道歉信生成器伺服器已啟動`);
  console.log(`[URL] 請開啟瀏覽器訪問: http://localhost:${PORT}`);
});
