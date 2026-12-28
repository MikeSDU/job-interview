const start = document.querySelector('#start');
const restart = document.querySelector('#restart');
const stage = document.querySelector('#stage');
const conversation = document.querySelector('#conversation');
const form = document.querySelector('#answer-form');
const answer = document.querySelector('#answer');
const submit = document.querySelector('#submit');
const feedback = document.querySelector('#feedback');
const download = document.querySelector('#download');
const status = document.querySelector('#status');
const sections = [
  ['strengths', 'Strengths'],
  ['knowledgeGaps', 'Knowledge gaps'],
  ['corrections', 'Corrections'],
  ['review', 'What to review'],
];
let interview;
let cooldown;
let expired = false;

function showStatus(message = '') {
  status.textContent = message;
  status.hidden = !message;
}

function appendText(parent, tag, content) {
  const element = document.createElement(tag);
  element.textContent = content;
  parent.append(element);
  return element;
}

function render() {
  start.hidden = Boolean(interview);
  restart.hidden = !interview;
  form.hidden = !interview || Boolean(interview.feedback) || expired;
  feedback.hidden = !interview?.feedback;
  download.hidden = feedback.hidden;
  stage.textContent = !interview ? 'Interview' : interview.feedback ? 'Interview complete' :
    interview.entries.length === 1 ? 'Question 1 of 2' : 'Question 2 of 2';
  conversation.replaceChildren();
  feedback.replaceChildren();
  for (const entry of interview?.entries ?? []) {
    const article = document.createElement('article');
    article.className = entry.role.toLowerCase();
    appendText(article, 'h3', entry.role);
    appendText(article, 'p', entry.text);
    conversation.append(article);
  }
  if (interview?.feedback) {
    appendText(feedback, 'h2', 'Feedback');
    for (const [key, title] of sections) {
      appendText(feedback, 'h3', title);
      const list = document.createElement('ul');
      for (const item of interview.feedback[key]) appendText(list, 'li', item);
      feedback.append(list);
    }
  }
}

async function request(path, data, waitingMessage) {
  start.disabled = restart.disabled = submit.disabled = true;
  answer.readOnly = true;
  showStatus(waitingMessage);
  try {
    const response = await fetch('/api/' + path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    const payload = await response.json();
    if (!response.ok) {
      showStatus(payload.error);
      if (response.status === 410) {
        expired = true;
        render();
      }
      const delay = Number(response.headers.get('Retry-After'));
      if (delay > 0) {
        const until = Date.now() + delay * 1000;
        function tick() {
          const remaining = Math.ceil((until - Date.now()) / 1000);
          if (remaining > 0) {
            showStatus(payload.error + ' Retry in ' + remaining + ' s.');
          } else {
            clearInterval(cooldown);
            cooldown = undefined;
            start.disabled = restart.disabled = submit.disabled = false;
            showStatus('You can try again now.');
          }
        }
        cooldown = setInterval(tick, 1000);
        tick();
      }
      return;
    }
    interview = payload;
    expired = false;
    answer.value = '';
    render();
    showStatus();
    if (interview.feedback) download.focus();
    else answer.focus();
  } catch {
    showStatus('The server could not be reached. Please try again.');
  } finally {
    if (!cooldown) start.disabled = restart.disabled = submit.disabled = false;
    answer.readOnly = false;
  }
}

start.addEventListener('click', () => request('start', {}, 'Starting the interview…'));
restart.addEventListener('click', () => request('start', {}, 'Starting a new interview…'));
form.addEventListener('submit', event => {
  event.preventDefault();
  if (submit.disabled) return;
  const text = answer.value.trim();
  if (!text) {
    showStatus('Enter your answer before submitting.');
    answer.focus();
    return;
  }
  const step = interview.entries.length;
  request('answer', { answer: text, step }, step === 1 ? 'Preparing the second question…' : 'Preparing your feedback…');
});

download.addEventListener('click', () => {
  if (!interview?.feedback) return;
  const entries = interview.entries.map(entry => '## ' + entry.role + '\n\n' + entry.text);
  const notes = sections.map(([key, title]) =>
    '### ' + title + '\n\n' + interview.feedback[key].map(item => '- ' + item.replaceAll('\n', '\n  ')).join('\n'));
  const text = ['# AI Job Interview Simulator — Web Interview', ...entries, '## Feedback', ...notes].join('\n\n') + '\n';
  const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'web_interview_transcript.md';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
