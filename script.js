// 道歉信模板
const templates = {
  publicFigure: {
    opening: [
      "在這裡我要鄭重向{recipient}道歉，",
      "我必須在此向{recipient}公開道歉，",
      "首先，我要向{recipient}表達最誠摯的歉意，"
    ],
    body: [
      "{reason}。\n\n我開了一個不恰當的玩笑/做出了不當的行為，這是我的錯誤。",
      "{reason}。\n\n這件事情的發生，完全是因為我的疏忽與不當判斷。",
      "{reason}。\n\n回想起來，我當時的言行確實非常不妥。"
    ],
    context: "因為自己{context}，說出/做出這樣既無知又沒有禮貌的行為，讓{recipient}感到不舒服與受傷，",
    reflection: [
      "身為公眾人物，我要更注意自己的言行。我應該要更了解、更尊重不同的立場與感受，才不會在不了解中傷害到對方。",
      "身為公眾人物，我的一言一行都具有社會影響力。我應該更加謹慎，用同理心去看待每一件事情。",
      "作為一個有社會影響力的人，我深知自己的言行會影響到很多人。我會從這次事件中深刻反省，確保不再犯同樣的錯誤。"
    ],
    closing: [
      "再次向{recipient}表達內心最深的歉意。",
      "我會用實際行動來證明我的改變，再次向{recipient}致歉。",
      "希望{recipient}能夠接受我真誠的道歉，我會記住這次的教訓。"
    ],
    signature: "對不起"
  },
  formal: {
    opening: [
      "尊敬的{recipient}：",
      "親愛的{recipient}：",
      "{recipient} 您好："
    ],
    body: [
      "我謹以此信向您表達我最誠摯的歉意。關於{reason}一事，我深感抱歉。",
      "首先，請允許我為{reason}向您致以最深切的歉意。這是我的疏忽，我對此深感愧疚。",
      "我寫這封信是為了就{reason}一事向您正式道歉。我完全理解這給您帶來的不便。"
    ],
    context: "考慮到{context}，我更加意識到自己行為的不當之處。",
    closing: [
      "我會認真反省，確保類似情況不再發生。再次向您表達我的歉意，希望能得到您的諒解。",
      "我承諾會從這次經歷中吸取教訓，並採取具體措施防止此類事件再次發生。",
      "我真誠地希望您能接受我的道歉，我會用實際行動來彌補這次的過失。"
    ],
    signature: "此致\n敬禮"
  },
  casual: {
    opening: [
      "嘿 {recipient}，",
      "{recipient}，",
      "親愛的 {recipient}，"
    ],
    body: [
      "我真的很抱歉{reason}。我知道這樣做不對，我感到很內疚。",
      "關於{reason}這件事，我想跟你說聲對不起。我知道我搞砸了。",
      "我必須為{reason}向你道歉。這完全是我的錯，我很後悔。"
    ],
    context: "{context}，這讓我更加意識到自己的問題。",
    closing: [
      "希望你能原諒我，我保證以後會更加注意的。",
      "我會努力改正的，希望我們還是好朋友。",
      "真的很抱歉，希望你能給我一個機會彌補。"
    ],
    signature: ""
  },
  heartfelt: {
    opening: [
      "親愛的 {recipient}，",
      "我最在乎的 {recipient}，",
      "{recipient}，我親愛的朋友，"
    ],
    body: [
      "我一直在想著要怎麼跟你說這些話。關於{reason}，我的心裡充滿了愧疚和自責。",
      "這些天來，{reason}這件事一直壓在我心頭。我知道我傷害了你，這讓我非常難過。",
      "我不知道該如何表達我內心的歉意。{reason}是我做過最後悔的事情之一。"
    ],
    context: "想到{context}，我的心情更加沉重。",
    closing: [
      "你對我來說非常重要，我不想因為我的過錯而失去你。請給我一個機會，讓我用行動來證明我的誠意。",
      "我知道道歉可能不足以彌補一切，但我希望你知道，我是真心後悔的。我會用時間來證明我的改變。",
      "無論你是否能原諒我，我都想讓你知道，你在我心中的位置無可取代。我會永遠記住這個教訓。"
    ],
    signature: "永遠愛你的"
  },
  professional: {
    opening: [
      "尊敬的 {recipient}：",
      "{recipient} 先生/女士：",
      "致 {recipient}："
    ],
    body: [
      "我代表本人/公司就{reason}一事向您致歉。我們深知此事對您造成的影響，對此深表遺憾。",
      "針對{reason}的情況，我們在此正式向您道歉。我們完全理解這對您業務/生活造成的不便。",
      "關於{reason}，我們承認這是我們的失誤，並為此向您誠摯道歉。"
    ],
    context: "鑒於{context}的情況，我們更加重視此次事件的嚴重性。",
    closing: [
      "我們已經採取相應措施，確保類似問題不會再次發生。如有任何疑問，請隨時與我們聯繫。",
      "我們將持續改進我們的服務/流程，以避免此類情況再次發生。感謝您的理解與支持。",
      "我們承諾會認真對待此事，並採取必要的改進措施。期待能繼續為您提供優質的服務。"
    ],
    signature: "順頌商祺"
  },
  humorous: {
    opening: [
      "{recipient}，我的好朋友，",
      "親愛的 {recipient}（請先深呼吸），",
      "{recipient}，在你想揍我之前，"
    ],
    body: [
      "好吧，我承認，{reason}這件事我確實搞砸了。如果道歉有用的話，我願意道歉一百次（好吧，也許九十九次）。",
      "關於{reason}...呃...我能說什麼呢？我的腦子當時可能去度假了。",
      "我知道{reason}讓你很不爽。說實話，連我自己都想穿越回去給自己一巴掌。"
    ],
    context: "而且{context}，這讓整件事更加「精彩」了（請注意我的諷刺語氣是對我自己的）。",
    closing: [
      "總之，我真的很抱歉。為了表示誠意，下次請你喝奶茶？（或者你想要什麼都行，只要不是要我的命）",
      "我保證以後會更靠譜的...至少會努力嘗試。原諒我好嗎？🙏",
      "希望你看完這封信能笑一笑，然後大人有大量地原諒我這個笨蛋。"
    ],
    signature: "你那個正在反省的朋友"
  }
};

// 隨機選擇陣列中的元素
function randomChoice(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// 生成道歉信
function generateApology(recipient, reason, context, format) {
  const template = templates[format];
  if (!template) return "請選擇道歉格式";

  let letter = "";

  // 公眾人物格式特殊處理
  if (format === "publicFigure") {
    letter = randomChoice(template.opening).replace(/{recipient}/g, recipient) + "\n\n";
    letter += randomChoice(template.body).replace("{reason}", reason) + "\n\n";

    if (context && context.trim()) {
      letter += template.context.replace("{context}", context).replace(/{recipient}/g, recipient) + "\n\n";
    }

    letter += randomChoice(template.reflection) + "\n\n";
    letter += randomChoice(template.closing).replace(/{recipient}/g, recipient) + "\n\n";
    letter += template.signature;
  } else {
    letter = randomChoice(template.opening).replace("{recipient}", recipient) + "\n\n";
    letter += randomChoice(template.body).replace("{reason}", reason) + "\n\n";

    if (context && context.trim()) {
      letter += template.context.replace("{context}", context) + "\n\n";
    }

    letter += randomChoice(template.closing) + "\n\n";

    if (template.signature) {
      letter += template.signature;
    }
  }

  return letter;
}

// DOM 元素
const form = document.getElementById("apologyForm");
const resultContainer = document.getElementById("result");
const apologyContent = document.getElementById("apologyContent");
const copyBtn = document.getElementById("copyBtn");
const regenerateBtn = document.getElementById("regenerateBtn");
const btnText = document.querySelector(".btn-text");
const btnLoading = document.querySelector(".btn-loading");

// 儲存最後的輸入值
let lastInput = {};

// 表單提交
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const recipient = document.getElementById("recipient").value.trim();
  const reason = document.getElementById("reason").value.trim();
  const context = document.getElementById("context").value.trim();
  const format = document.getElementById("format").value;

  if (!recipient || !reason || !format) {
    showToast("請填寫所有必填欄位");
    return;
  }

  lastInput = { recipient, reason, context, format };

  // 顯示載入狀態
  btnText.style.display = "none";
  btnLoading.style.display = "inline";
  form.querySelector("button").disabled = true;

  // 模擬生成延遲
  await new Promise(resolve => setTimeout(resolve, 800));

  const apology = generateApology(recipient, reason, context, format);

  // 顯示輸入摘要
  document.getElementById("inputSummary").textContent = recipient;
  apologyContent.textContent = apology;
  resultContainer.style.display = "block";

  // 滾動到結果
  resultContainer.scrollIntoView({ behavior: "smooth" });

  // 恢復按鈕狀態
  btnText.style.display = "inline";
  btnLoading.style.display = "none";
  form.querySelector("button").disabled = false;
});

// 複製功能
copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(apologyContent.textContent);
    showToast("已複製到剪貼簿！");
  } catch (err) {
    // Fallback for older browsers
    const textArea = document.createElement("textarea");
    textArea.value = apologyContent.textContent;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand("copy");
    document.body.removeChild(textArea);
    showToast("已複製到剪貼簿！");
  }
});

// 重新生成
regenerateBtn.addEventListener("click", () => {
  if (lastInput.recipient) {
    const apology = generateApology(
      lastInput.recipient,
      lastInput.reason,
      lastInput.context,
      lastInput.format
    );
    apologyContent.textContent = apology;
    showToast("已重新生成！");
  }
});

// Toast 通知
function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2000);
}

// ========== 新聞分析功能 ==========

// 儲存分析結果
let currentAnalysis = null;

// 呼叫後端 API 分析新聞
async function analyzeNewsFromUrl(url, personName) {
  const response = await fetch('/api/analyze-news', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, personName })
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || '分析失敗');
  }

  return response.json();
}

// 新聞分析按鈕事件
document.getElementById("analyzeNewsBtn").addEventListener("click", async () => {
  const newsUrl = document.getElementById("newsUrl").value.trim();
  const personName = document.getElementById("publicFigureName").value.trim();

  if (!newsUrl) {
    showToast("請輸入新聞連結");
    return;
  }

  if (!personName) {
    showToast("請輸入該道歉的公眾人物名稱");
    return;
  }

  // 驗證 URL 格式
  try {
    new URL(newsUrl);
  } catch {
    showToast("請輸入有效的網址");
    return;
  }

  const btnText = document.querySelector(".btn-analyze-text");
  const btnLoading = document.querySelector(".btn-analyze-loading");
  const btn = document.getElementById("analyzeNewsBtn");

  // 顯示載入狀態
  btnText.style.display = "none";
  btnLoading.style.display = "inline";
  btn.disabled = true;

  try {
    // 呼叫後端 API 分析新聞
    currentAnalysis = await analyzeNewsFromUrl(newsUrl, personName);

    // 顯示分析結果
    document.getElementById("analyzedPerson").textContent = currentAnalysis.person;
    document.getElementById("analyzedEvent").textContent = currentAnalysis.event;
    document.getElementById("analyzedVictim").textContent = currentAnalysis.victim;
    document.getElementById("newsAnalysisResult").style.display = "block";

    showToast("新聞分析完成！");
  } catch (error) {
    showToast(error.message || "分析失敗，請稍後再試");
    console.error("分析錯誤:", error);
  } finally {
    // 恢復按鈕狀態
    btnText.style.display = "inline";
    btnLoading.style.display = "none";
    btn.disabled = false;
  }
});

// 使用分析結果生成道歉文（使用 AI）
document.getElementById("useAnalysisBtn").addEventListener("click", async () => {
  if (!currentAnalysis) {
    showToast("請先分析新聞");
    return;
  }

  const useAnalysisBtn = document.getElementById("useAnalysisBtn");
  const originalBtnText = useAnalysisBtn.textContent;

  // 顯示載入狀態
  useAnalysisBtn.textContent = "AI 生成中...";
  useAnalysisBtn.disabled = true;

  try {
    // 呼叫後端 AI 生成 API
    const response = await fetch('/api/generate-apology', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        newsContent: currentAnalysis.newsContent || currentAnalysis.event,
        personName: currentAnalysis.person,
        title: currentAnalysis.title
      })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'AI 生成失敗');
    }

    const result = await response.json();

    // 填入表單（供參考）
    document.getElementById("recipient").value = currentAnalysis.victim;
    document.getElementById("reason").value = currentAnalysis.event;
    document.getElementById("context").value = currentAnalysis.context || '';
    document.getElementById("format").value = "publicFigure";

    // 顯示 AI 生成的道歉文
    document.getElementById("inputSummary").textContent = currentAnalysis.person || "公眾人物";
    apologyContent.textContent = result.apology;
    resultContainer.style.display = "block";
    resultContainer.scrollIntoView({ behavior: "smooth" });

    // 更新 lastInput 供重新生成使用
    lastInput = {
      recipient: currentAnalysis.victim,
      reason: currentAnalysis.event,
      context: currentAnalysis.context,
      format: "publicFigure",
      useAI: true,
      newsContent: currentAnalysis.newsContent,
      personName: currentAnalysis.person,
      title: currentAnalysis.title
    };

    showToast("AI 道歉文已生成！");

  } catch (error) {
    console.error("AI 生成錯誤:", error);
    showToast(error.message || "生成失敗，請稍後再試");

    // 如果 AI 失敗，使用固定模板作為備案
    let apology = generateApology(
      currentAnalysis.victim,
      currentAnalysis.event,
      currentAnalysis.context,
      "publicFigure"
    );

    if (currentAnalysis.person && !currentAnalysis.person.includes("無法識別")) {
      apology += "\n\n" + currentAnalysis.person;
    }

    document.getElementById("inputSummary").textContent = currentAnalysis.person || "公眾人物";
    apologyContent.textContent = apology;
    resultContainer.style.display = "block";
    resultContainer.scrollIntoView({ behavior: "smooth" });
  } finally {
    // 恢復按鈕狀態
    useAnalysisBtn.textContent = originalBtnText;
    useAnalysisBtn.disabled = false;
  }
});
