(function () {
  // Sample questions so the page is never empty
  const defaults = [
    { id: 1, author: 'Omar', role: 'Freshman', topic: 'Freshman Advice', solved: false,
      text: 'What should I expect from my first semester in Computer Science?',
      answers: [
        { author: 'Sara', role: 'Senior', text: 'Focus on programming basics and keep up with the weekly labs. Do not fall behind early.' }
      ] },
    { id: 2, author: 'Hamad', role: 'Sophomore', topic: 'Mathematics', solved: true,
      text: 'How do I prepare for the Calculus 2 exam?',
      answers: [
        { author: 'Khalid', role: 'Senior', text: 'Solve past practice problems and review integration techniques every day.' }
      ] },
    { id: 3, author: 'Mariam', role: 'Freshman', topic: 'Databases', solved: false,
      text: 'What is the difference between a primary key and a foreign key?',
      answers: [] }
  ];

  let questions = JSON.parse(localStorage.getItem('unisphereQuestions')) || defaults;
  let filter = 'all';

  const box = document.getElementById('questions');

  function save() {
    localStorage.setItem('unisphereQuestions', JSON.stringify(questions));
  }

  // Stops users from injecting HTML into the page
  function clean(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function getUser() {
    const raw = localStorage.getItem('unisphereUser');
    return raw ? JSON.parse(raw) : null;
  }

  function giveXp(amount) {
    const user = getUser();
    if (!user) return false;
    user.xp += amount;
    localStorage.setItem('unisphereUser', JSON.stringify(user));
    return true;
  }

  function roleTag(role) {
    return '<span class="role' + (role === 'Senior' ? ' senior' : '') + '">' + clean(role) + '</span>';
  }

  function render() {
    const items = questions
      .filter((q) => filter === 'all' || (filter === 'solved' ? q.solved : !q.solved))
      .sort((a, b) => b.id - a.id);

    box.innerHTML = items.map((q) => {
      const answers = q.answers.map((a) =>
        '<div class="answer"><div class="post-head"><strong>' + clean(a.author) + '</strong>' +
        roleTag(a.role) + '</div><p>' + clean(a.text) + '</p></div>'
      ).join('');

      return '<article class="q-card">' +
        '<div class="post-head"><strong>' + clean(q.author) + '</strong>' + roleTag(q.role) +
        '<span class="tag">' + clean(q.topic) + '</span>' +
        (q.solved ? '<span class="tag solved-tag">Solved</span>' : '') + '</div>' +
        '<p class="question-text">' + clean(q.text) + '</p>' +
        '<h4>' + q.answers.length + ' answer(s)</h4>' + answers +
        '<div class="answer-form">' +
        '<input type="text" class="answer-input" placeholder="Write an answer (+15 XP)">' +
        '<button class="btn btn-glass answer-btn" data-id="' + q.id + '" type="button">Answer</button>' +
        '<button class="btn btn-glass solve-btn" data-id="' + q.id + '" type="button">' +
        (q.solved ? 'Reopen' : 'Mark as solved') + '</button></div>' +
        '<small class="error answer-error"></small></article>';
    }).join('') || '<p class="muted-text">No questions here yet.</p>';
  }

  // Ask a new question
  document.getElementById('askForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const field = document.getElementById('questionText');
    const text = field.value.trim();
    const error = document.getElementById('askError');

    if (text.length < 10) {
      error.textContent = 'Please write at least 10 characters.';
      return;
    }
    error.textContent = '';

    const user = getUser();
    questions.push({
      id: Date.now(),
      author: user ? user.name : 'Guest',
      role: user ? user.year : 'Guest',
      topic: document.getElementById('topic').value,
      text: text,
      solved: false,
      answers: []
    });
    save();
    field.value = '';

    document.getElementById('askMsg').textContent = giveXp(10)
      ? 'Question posted! You earned +10 XP.'
      : 'Question posted! Create a profile to earn XP.';
    render();
  });

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      filter = btn.dataset.filter;
      render();
    });
  });

  // Answer and Solved buttons (one listener for all questions)
  box.addEventListener('click', (e) => {
    const id = Number(e.target.dataset.id);
    if (!id) return;
    const q = questions.find((item) => item.id === id);

    if (e.target.classList.contains('solve-btn')) {
      q.solved = !q.solved;
      save();
      render();
    }

    if (e.target.classList.contains('answer-btn')) {
      const card = e.target.closest('.q-card');
      const input = card.querySelector('.answer-input');
      const error = card.querySelector('.answer-error');
      const text = input.value.trim();

      if (text.length < 5) {
        error.textContent = 'Please write at least 5 characters.';
        return;
      }
      const user = getUser();
      q.answers.push({
        author: user ? user.name : 'Guest',
        role: user ? user.year : 'Guest',
        text: text
      });
      save();
      document.getElementById('askMsg').textContent = giveXp(15)
        ? 'Answer posted! You earned +15 XP.'
        : 'Answer posted! Create a profile to earn XP.';
      render();
    }
  });

  render();
})();