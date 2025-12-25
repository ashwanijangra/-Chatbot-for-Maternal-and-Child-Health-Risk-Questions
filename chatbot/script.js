let userDetails = {};
let detailsEntered = false;

function showForm() {
  if (!detailsEntered) {
    document.getElementById('user-details-form').style.display = 'block';
  }
}

function saveDetails() {
  userDetails.age = document.getElementById('age').value;
  userDetails.weight = document.getElementById('weight').value;
  userDetails.week = document.getElementById('pregnancyWeek').value;
  userDetails.count = document.getElementById('pregnancyCount').value;

  if (!userDetails.age || !userDetails.weight || !userDetails.week || !userDetails.count) {
    alert("Please fill all the details.");
    return;
  }

  detailsEntered = true;
  alert('Details saved. You can now ask Anaya your health questions.');
  document.getElementById('user-details-form').style.display = 'none';
}

function sendMessage() {
  const input = document.getElementById('user-input');
  const message = input.value.trim();
  const messagesDiv = document.getElementById('messages');

  if (!message || !detailsEntered) {
    alert("Please enter a question and fill in your details first.");
    return;
  }

  messagesDiv.innerHTML += `<div class='user-message'><strong>You:</strong> ${message}</div>`;
  input.value = '';

  const typingMsg = document.createElement('div');
  typingMsg.className = 'bot-message';
  typingMsg.innerHTML = `<strong>Anaya:</strong> <span class="dots">Typing<span>.</span><span>.</span><span>.</span></span>`;
  messagesDiv.appendChild(typingMsg);
  messagesDiv.scrollTop = messagesDiv.scrollHeight;

  // Hardcoded answer
  if (/who\s+created\s+you/i.test(message)) {
    setTimeout(() => {
      typingMsg.innerHTML = `<strong>Anaya:</strong> I’m created by a developer team of students of LPU — Ashwani Jangra and Niharika Lumba.`;
      messagesDiv.scrollTop = messagesDiv.scrollHeight;
    }, 1000);
    return;
  }

  fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer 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',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model: "mistralai/mixtral-8x7b-instruct",
      messages: [
        {
          role: 'system',
          content: 'You are Anaya, a friendly maternal and child health assistant. Only answer questions related to pregnancy, maternal health, baby development, nutrition, and health risk factors. Politely refuse any unrelated queries.'
        },
        {
          role: 'user',
          content: `User Details: Age ${userDetails.age}, Week ${userDetails.week}, Weight ${userDetails.weight}, Count ${userDetails.count}. Question: ${message}`
        }
      ]
    })
  })
    .then(res => res.json())
    .then(data => {
      let reply = data.choices?.[0]?.message?.content || "Sorry, I couldn't find a relevant answer.";

      const seriousKeywords = /(bleeding|pain|high blood pressure|emergency|fainting|dangerous|unconscious|hospital)/i;
if (seriousKeywords.test(reply)) {
  reply += `
    <br><br>⚠️ <strong>It looks like you may need urgent help.</strong>
    <ul>
      <li>🏥 <a href="https://www.google.com/maps/search/hospital+near+me" target="_blank">Find nearby hospitals</a></li>
      <li>🩺 <a href="https://www.practo.com/consult" target="_blank">Consult a doctor online on Practo</a></li>
      <li>💊 <a href="https://www.1mg.com/online-doctor-consultation" target="_blank">Tata 1mg Online Consultation</a></li>
    </ul>
  `;
}


      typingMsg.innerHTML = `<strong>Anaya:</strong> ${reply}`;
      messagesDiv.scrollTop = messagesDiv.scrollHeight;
    })
    .catch(() => {
      typingMsg.innerHTML = `<strong>Anaya:</strong> Sorry, I couldn't respond right now. Please try again.`;
    });
}

function handleKeyPress(event) {
  if (event.key === 'Enter') {
    sendMessage();
  }
}

document.getElementById('toggle-dark').onclick = () => {
  document.body.classList.toggle('dark-mode');
};
