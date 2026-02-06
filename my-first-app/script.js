/******** 🔒 잠금 ********/
const PASSWORD = "1234";
unlockBtn.onclick = () => {
  if (passwordInput.value === PASSWORD) {
    lockScreen.style.display = "none";
    app.style.display = "block";
  }
};

/******** 카드사 프리셋 ********/
const CARD_PRESETS = {
  hyundai:{name:"현대카드",days:[1,5,10,12,15,20,23,24,25,26],from:{25:14}},
  samsung:{name:"삼성카드",days:[1,5,10,11,12,13,14,15,18,21,22,23,24,25,26],from:{25:13}},
  shinhan:{name:"신한카드",days:[1,2,3,4,5,6,7,8,9,10,11,12,13,14],from:{14:1}},
  kb:{name:"KB국민카드",days:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,25],from:{14:1}},
  woori:{name:"우리카드",days:[1,2,3,4,5,6,7,8,9,10,11,12,13,14],from:{14:1}},
  hana:{name:"하나카드",days:[1,5,7,8,10,12,13,14,15,17,18,20,21,23,25,27],from:{13:31}},
  lotte:{name:"롯데카드",days:[1,5,7,10,14,15,17,20,21,22,23,25],from:{14:1}},
  citi:{name:"씨티카드",days:[1,3,5,7,9,10,12,13,15,20,23,25,26,27,28],from:{12:1}},
  ibk:{name:"IBK기업",days:[1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],from:{15:1}}
};

let activeCard = null;

/******** 카드사 UI ********/
const cardCompany = document.getElementById("cardCompany");
const billingDay = document.getElementById("billingDay");
const cardInfo = document.getElementById("cardInfo");

Object.keys(CARD_PRESETS).forEach(k=>{
  const o=document.createElement("option");
  o.value=k; o.textContent=CARD_PRESETS[k].name;
  cardCompany.appendChild(o);
});

function updateBillingDays(){
  billingDay.innerHTML="";
  CARD_PRESETS[cardCompany.value].days.forEach(d=>{
    const o=document.createElement("option");
    o.value=d; o.textContent=d+"일";
    billingDay.appendChild(o);
  });
}
cardCompany.onchange=updateBillingDays;
updateBillingDays();

applyCard.onclick=()=>{
  activeCard={key:cardCompany.value,day:Number(billingDay.value)};
  cardInfo.textContent=`${CARD_PRESETS[activeCard.key].name} / ${activeCard.day}일 적용`;
};

/******** 데이터 ********/
const records = JSON.parse(localStorage.getItem("records")) || [];

/******** 청구월 계산 ********/
function getBillingMonth(date){
  if(!activeCard) return date.slice(0,7);
  const d=new Date(date);
  let y=d.getFullYear(), m=d.getMonth()+1;
  const from=CARD_PRESETS[activeCard.key].from[activeCard.day];
  if(from && d.getDate()>=from){ m++; if(m===13){m=1;y++;}}
  return `${y}-${String(m).padStart(2,"0")}`;
}

/******** 저장 ********/
saveBtn.onclick=()=>{
  records.push({
    amount:+amountInput.value,
    date:dateInput.value,
    type:typeInput.value,
    method:methodInput.value,
    billingMonth: methodInput.value==="credit" ? getBillingMonth(dateInput.value) : dateInput.value.slice(0,7),
    category:categoryInput.value
  });
  localStorage.setItem("records",JSON.stringify(records));
  renderAll();
};

/******** 달력 & 요약 ********/
let current=new Date();

function renderAll(){
  renderSummary();
  renderCalendar();
}

function renderSummary(){
  let inc=0, exp=0;
  records.forEach(r=>{
    if(r.type==="income") inc+=r.amount;
    else exp+=r.amount;
  });
  totalIncome.textContent=inc.toLocaleString()+"원";
  totalExpense.textContent=exp.toLocaleString()+"원";
  balance.textContent=(inc-exp).toLocaleString()+"원";
}

function renderCalendar(){
  calendar.innerHTML=""; dayDetail.innerHTML="";
  const y=current.getFullYear(), m=current.getMonth()+1;
  const month=`${y}-${String(m).padStart(2,"0")}`;
  currentMonth.textContent=`${y}년 ${m}월`;
  let total=0;
  const days=new Date(y,m,0).getDate();

  for(let d=1;d<=days;d++){
    const date=`${month}-${String(d).padStart(2,"0")}`;
    let sum=0;
    records.forEach(r=>{
      if(r.type==="expense" && r.billingMonth===month && r.date===date){
        sum+=r.amount; total+=r.amount;
      }
    });
    const div=document.createElement("div");
    div.className="calendar-day";
    div.innerHTML=`<strong>${d}</strong>${sum?sum.toLocaleString()+"원":""}`;
    div.onclick=()=>showDetail(date,month);
    calendar.appendChild(div);
  }
  monthlyTotal.textContent=`이번 달 출금: ${total.toLocaleString()}원`;
}

function showDetail(date,month){
  dayDetail.innerHTML="";
  records.forEach((r,i)=>{
    if(r.date===date && r.billingMonth===month){
      const li=document.createElement("li");
      li.innerHTML=`${r.category} | ${r.amount.toLocaleString()}원 <button onclick="del(${i})">❌</button>`;
      dayDetail.appendChild(li);
    }
  });
}

window.del=i=>{
  records.splice(i,1);
  localStorage.setItem("records",JSON.stringify(records));
  renderAll();
};

prevMonth.onclick=()=>{current.setMonth(current.getMonth()-1);renderCalendar();}
nextMonth.onclick=()=>{current.setMonth(current.getMonth()+1);renderCalendar();}

renderAll();
