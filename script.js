let animationInterval;
let deliveryStartTime = "";

// ===== Telegram Config (Group Chat) =====
const TELEGRAM_BOT_TOKEN = "7855792983:AAFHz0DUNqGr8lGyYXnO4W4kh7RI_1y14ps"; // Bot Token
const TELEGRAM_CHAT_ID = "-1481970507";      // Group Chat ID (ចាប់ផ្តើមដោយ -)

// Function to send message to Telegram Group
function sendTelegramMessage(message) {
  fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: 1481970507, text: message })
  })
  .then(res => res.json())
  .then(res => console.log(res))
  .catch(err => console.log(err));
}

// ===== Admin Login =====
const adminUsername = "admin";
const adminPassword = "1234";

const adminLoginDiv = document.getElementById('adminLogin');
const deliverySectionDiv = document.getElementById('deliverySection');
const adminDashboardDiv = document.getElementById('adminDashboard');
const loginBtn = document.getElementById('loginBtn');
const loginMsg = document.getElementById('loginMsg');
const adminCounterP = document.getElementById('adminCounter');
const historyTableBody = document.querySelector('#historyTable tbody');
const logoutBtn = document.getElementById('logoutBtn');
const monthSelect = document.getElementById('monthSelect');

// Khmer month names
const khmerMonths = {
  "01": "មករា","02": "កុម្ភៈ","03": "មីនា","04": "មេសា",
  "05": "ឧសភា","06": "មិថុនា","07": "កក្កដា","08": "សីហា",
  "09": "កញ្ញា","10": "តុលា","11": "វិច្ឆិកា","12": "ធ្នូ"
};

// ===== Admin Login =====
loginBtn.addEventListener('click', () => {
  const user = document.getElementById('adminUser').value;
  const pass = document.getElementById('adminPass').value;
  if(user === adminUsername && pass === adminPassword){
    adminLoginDiv.style.display = "none";
    deliverySectionDiv.style.display = "block";
    adminDashboardDiv.style.display = "block";
    generateMonthOptions();
    updateCounterAndHistory();
  } else {
    loginMsg.textContent = "Username ឬ Password មិនត្រឹមត្រូវ!";
  }
});

logoutBtn.addEventListener('click', () => {
  adminLoginDiv.style.display = "block";
  deliverySectionDiv.style.display = "block";
  adminDashboardDiv.style.display = "none";
});

// ===== Delivery & History =====
function getTodayKey() { return new Date().toISOString().split('T')[0]; }
function getMonthKey(dateStr) { return dateStr.substring(0,7); }

function loadHistory(dateKey){ return JSON.parse(localStorage.getItem(dateKey+"_history")||"[]"); }
function addHistory(from,to,startTime,endTime){
  const todayKey = getTodayKey()+"_history";
  const monthKey = getMonthKey(getTodayKey());
  const history = loadHistory(getTodayKey());
  history.push({from,to,startTime,endTime,month:monthKey});
  localStorage.setItem(todayKey,JSON.stringify(history));
  generateMonthOptions();
}

function loadAllHistory(){
  const allHistory=[];
  for(let i=0;i<localStorage.length;i++){
    const key = localStorage.key(i);
    if(key.endsWith("_history")){
      allHistory.push(...JSON.parse(localStorage.getItem(key)||"[]"));
    }
  }
  return allHistory;
}

function renderHistory(month){
  const allHistory=loadAllHistory();
  const filtered = month ? allHistory.filter(e=>e.month===month) : allHistory;
  historyTableBody.innerHTML="";
  filtered.forEach(entry=>{
    const tr=document.createElement('tr');
    tr.innerHTML=`<td>${entry.from}</td><td>${entry.to}</td><td>${entry.startTime}</td><td>${entry.endTime}</td>`;
    historyTableBody.appendChild(tr);
  });
}

function updateCounter(month){
  const allHistory=loadAllHistory();
  const filtered=month ? allHistory.filter(e=>e.month===month) : allHistory;
  adminCounterP.textContent = month ? `ចំនួនដឹកសរុបក្នុងខែ ${khmerMonths[month.split('-')[1]]} ${month.split('-')[0]}: ${filtered.length}` :
  `ចំនួនដឹកសរុបថ្ងៃនេះ: ${filtered.length}`;
}

function generateMonthOptions(){
  const allHistory=loadAllHistory();
  const months=new Set();
  allHistory.forEach(e=>months.add(e.month));
  monthSelect.innerHTML="";
  months.forEach(m=>{
    const monthNum=m.split('-')[1],year=m.split('-')[0];
    const option=document.createElement('option');
    option.value=m;
    option.textContent=khmerMonths[monthNum]+" "+year;
    monthSelect.appendChild(option);
  });
}

monthSelect.addEventListener('change',()=>{ const month=monthSelect.value; renderHistory(month); updateCounter(month); });
function updateCounterAndHistory(){ const month=monthSelect.value||null; renderHistory(month); updateCounter(month); }

// ===== Delivery Logic =====
let deliveryCount = 0;
const todayKey = getTodayKey();
function resetDailyCounterIfNeeded(){
  const lastStoredDate = localStorage.getItem("lastDate") || "";
  const today = todayKey;
  if(lastStoredDate !== today){
    deliveryCount = 0;
    localStorage.setItem(today, deliveryCount);
    localStorage.setItem("lastDate", today);
  } else {
    deliveryCount = parseInt(localStorage.getItem(today)) || 0;
  }
}
resetDailyCounterIfNeeded();

const startBtn = document.getElementById('startBtn');
const arrivedBtn = document.getElementById('arrivedBtn');
const truck = document.getElementById('truck');
const statusDiv = document.getElementById('status');
const counterDiv = document.getElementById('counter');

function updateCounterUI(){ counterDiv.textContent=`ចំនួនដឹកសរុបថ្ងៃនេះ: ${deliveryCount}`; }
updateCounterUI();

startBtn.addEventListener('click',()=>{
  const from=document.getElementById('from').value||"ទីតាំងចេញពី";
  const to=document.getElementById('to').value||"ទីតាំងទៅកាន់";
  deliveryStartTime=new Date().toLocaleTimeString();
  statusDiv.textContent=`កំពុងដឹកពី ${from} ទៅ ${to}...`;
  statusDiv.className='status in-transit';
  startBtn.disabled=true; arrivedBtn.disabled=false;

  let start=0,end=240; truck.style.left='0px';
  animationInterval=setInterval(()=>{if(start<end){start+=2;truck.style.left=start+'px';}},20);
});

arrivedBtn.addEventListener('click',()=>{
  clearInterval(animationInterval);

  const from=document.getElementById('from').value||"ទីតាំងចេញពី";
  const to=document.getElementById('to').value||"ទីតាំងទៅកាន់";
  const deliveryEndTime=new Date().toLocaleTimeString();
  statusDiv.textContent=`បានដល់ទីតាំង ${to}! ✅`; 
  statusDiv.className='status delivered';

  deliveryCount++;
  localStorage.setItem(todayKey, deliveryCount);
  updateCounterUI();

  // Telegram per delivery to Group
  const message = `🚚 ដឹកជញ្ជូនបានជោគជ័យ!\nចេញពី: ${from}\nទៅកាន់: ${to}\nពេល: ${deliveryEndTime}\nសរុបថ្ងៃនេះ: ${deliveryCount}`;
  sendTelegramMessage(message);

  addHistory(from,to,deliveryStartTime,deliveryEndTime);
  updateCounterAndHistory();

  startBtn.disabled=false; 
  arrivedBtn.disabled=true;

  // លោតចូល Admin Dashboard
  deliverySectionDiv.style.display="none";
  adminDashboardDiv.style.display="block";
});

// ===== Delete Buttons =====
document.getElementById('deleteTodayBtn').addEventListener('click', () => {
  if(confirm("តើអ្នកចង់លុបទិន្នន័យថ្ងៃនេះមែន?")){
    localStorage.removeItem(getTodayKey());
    localStorage.removeItem(getTodayKey()+"_history");
    updateCounterAndHistory();
    deliveryCount=0;
    updateCounterUI();
  }
});

document.getElementById('deleteAllBtn').addEventListener('click', () => {
  if(confirm("តើអ្នកចង់លុបទិន្នន័យទាំងអស់មែន?")){
    localStorage.clear();
    updateCounterAndHistory();
    deliveryCount=0;
    updateCounterUI();
  }
});

// ===== Telegram Daily Summary at 5:00 PM =====
function sendDailySummary(){
  const count = parseInt(localStorage.getItem(todayKey)) || 0;
  const message = `📊 សរុបចំនួនដឹកសម្រាប់ថ្ងៃនេះ: ${count}`;
  sendTelegramMessage(message);
}

// Check every minute
setInterval(()=>{
  const now = new Date();
  if(now.getHours() === 17 && now.getMinutes() === 0){
    sendDailySummary();
  }
}, 60000);
