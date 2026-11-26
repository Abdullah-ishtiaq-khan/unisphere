(function () {
  const names = ['Computer Science', 'Engineering', 'Business', 'Medicine'];

  // Sample posts so the page is never empty
  const defaultPosts = [
    { id: 1, community: 'Computer Science', author: 'Omar', role: 'Freshman', votes: 5,
      text: 'Which programming language should I focus on first?' },
    { id: 2, community: 'Computer Science', author: 'Sara', role: 'Senior', votes: 12,
      text: 'Start with Python, then move to Java for Data Structures. Practice a little every day.' },
    { id: 3, community: 'Engineering', author: 'Hamad', role: 'Sophomore', votes: 3,
      text: 'Any tips for passing Calculus 2?' },
    { id: 4, community: 'Business', author: 'Mariam', role: 'Senior', votes: 8,
      text: 'Join one student club in your first semester. It helps a lot with networking.' },
    { id: 5, community: 'Medicine', author: 'Layla', role: 'Junior', votes: 6,
      text: 'Make flashcards early. Reviewing a little each day beats cramming.' }
  ];

  let posts = JSON.parse(localStorage.getItem('unispherePosts')) || defaultPosts;
  let voted = JSON.parse(localStorage.getItem('unisphereVoted')) || [];
  let current = null;

  const list = document.getElementById('communityList');
  const view = document.getElementById('communityView');
  const postsBox = document.getElementById('posts');

  function save() {
    localStorage.setItem('unispherePosts', JSON.stringify(posts));
    localStorage.setItem('unisphereVoted', JSON.stringify(voted));
  }

  // Stops users from injecting HTML into the page
  function clean(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function giveXp(amount) {
    const raw = localStorage.getItem('unisphereUser');
    if (!raw) return false;
    const user = JSON.parse(raw);
    user.xp += amount;
    localStorage.setItem('unisphereUser', JSON.stringify(user));
    return true;
  }

  function renderCommunities() {
    list.innerHTML = names.map((n) => {
      const count = posts.filter((p) => p.community === n).length;
      return '<button class="glass community-card' + (n === current ? ' selected' : '') +
        '" data-name="' + n + '"><h3>' + n + '</h3><p>' + count + ' posts</p></button>';
    }).join('');

    list.querySelectorAll('.community-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        current = btn.dataset.name;
        document.getElementById('postMsg').textContent = '';
        renderCommunities();
        renderPosts();
      });
    });
  }

  function renderPosts() {
    view.hidden = false;
    document.getElementById('communityTitle').textContent = current + ' community';

    const items = posts
      .filter((p) => p.community === current)
      .sort((a, b) => b.votes - a.votes);

    postsBox.innerHTML = items.map((p) => {
      const isSenior = p.role === 'Senior';
      return '<article class="post">' +
        '<div class="post-head"><strong>' + clean(p.author) + '</strong>' +
        '<span class="role' + (isSenior ? ' senior' : '') + '">' + clean(p.role) + '</span></div>' +
        '<p>' + clean(p.text) + '</p>' +
        '<button class="vote-btn' + (voted.includes(p.id) ? ' done' : '') +
        '" data-id="' + p.id + '">&#9650; ' + p.votes + '</button></article>';
    }).join('') || '<p class="muted-text">No posts yet. Be the first!</p>';

    postsBox.querySelectorAll('.vote-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.id);
        if (voted.includes(id)) return;       // one vote per post
        posts.find((p) => p.id === id).votes++;
        voted.push(id);
        save();
        renderPosts();
      });
    });
  }

  document.getElementById('postForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const box = document.getElementById('postText');
    const text = box.value.trim();
    const error = document.getElementById('postError');

    if (text.length < 10) {
      error.textContent = 'Please write at least 10 characters.';
      return;
    }
    error.textContent = '';

    const raw = localStorage.getItem('unisphereUser');
    const user = raw ? JSON.parse(raw) : null;

    posts.push({
      id: Date.now(),
      community: current,
      author: user ? user.name : 'Guest',
      role: user ? user.year : 'Guest',
      votes: 0,
      text: text
    });
    save();
    box.value = '';

    const earned = giveXp(15);
    document.getElementById('postMsg').textContent = earned
      ? 'Posted! You earned +15 XP.'
      : 'Posted! Create a profile to earn XP for your posts.';

    renderCommunities();
    renderPosts();
  });

  renderCommunities();
})();