(function () {
  const form = document.getElementById('signupForm');
  const dashboard = document.getElementById('dashboard');

  function setError(id, message) {
    document.getElementById(id + 'Error').textContent = message;
    document.getElementById(id).classList.toggle('invalid', message !== '');
  }

  // Validate the form. Returns true if everything is OK.
  function validate() {
    let ok = true;
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    if (name.length < 3) { setError('name', 'Please enter at least 3 characters.'); ok = false; }
    else setError('name', '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('email', 'Please enter a valid email.'); ok = false; }
    else setError('email', '');

    if (password.length < 6 || !/\d/.test(password)) { setError('password', 'Use 6+ characters with at least one number.'); ok = false; }
    else setError('password', '');

    ['university', 'major', 'year'].forEach((id) => {
      if (document.getElementById(id).value === '') { setError(id, 'Please choose an option.'); ok = false; }
      else setError(id, '');
    });

    return ok;
  }

  function showDashboard(user) {
    form.hidden = true;
    dashboard.hidden = false;
    document.getElementById('userName').textContent = user.name;
    document.getElementById('userInfo').textContent =
      user.year + ' | ' + user.major + ' | ' + user.university;

    const level = Math.floor(user.xp / 100) + 1;
    document.getElementById('level').textContent = level;
    document.getElementById('xp').textContent = user.xp;
    document.getElementById('xpFill').style.width = (user.xp % 100) + '%';

    const badges = ['Welcome'];
    if (user.xp >= 100) badges.push('Rising Star');
    if (user.xp >= 300) badges.push('Knowledge Hero');
    document.getElementById('badges').innerHTML =
      badges.map((b) => '<span class="badge">' + b + '</span>').join('');
  }

  function saveUser(user) {
    localStorage.setItem('unisphereUser', JSON.stringify(user));
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) return;

    const user = {
      name: document.getElementById('name').value.trim(),
      email: document.getElementById('email').value.trim(),
      university: document.getElementById('university').value,
      major: document.getElementById('major').value,
      year: document.getElementById('year').value,
      xp: 50
    };
    saveUser(user);
    showDashboard(user);
  });

  document.getElementById('addXp').addEventListener('click', () => {
    const user = JSON.parse(localStorage.getItem('unisphereUser'));
    user.xp += 20;
    saveUser(user);
    showDashboard(user);
  });

  document.getElementById('logout').addEventListener('click', () => {
    localStorage.removeItem('unisphereUser');
    dashboard.hidden = true;
    form.hidden = false;
    form.reset();
  });

  // If the user already signed up, show the dashboard straight away
  const saved = localStorage.getItem('unisphereUser');
  if (saved) showDashboard(JSON.parse(saved));
})();