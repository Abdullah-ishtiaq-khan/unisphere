function countOf(key, fallback) {
  var data = JSON.parse(localStorage.getItem(key));
  if (data === null) {
    return fallback;
  }
  return data.length;
}

function countUp(id, target) {
  var element = document.getElementById(id);
  var current = 0;
  var step = Math.ceil(target / 30);

  var timer = setInterval(function () {
    current = current + step;
    if (current >= target) {
      current = target;
      clearInterval(timer);
    }
    element.textContent = current;
  }, 40);
}

countUp('statPosts', countOf('unispherePosts', 5));
countUp('statQuestions', countOf('unisphereQuestions', 3));
countUp('statGroups', countOf('unisphereGroups', 4));
countUp('statResources', countOf('unisphereResources', 4));

var savedUser = localStorage.getItem('unisphereUser');

if (savedUser === null) {
  document.getElementById('welcomeTitle').textContent = 'Ready to join?';
  document.getElementById('welcomeText').textContent = 'Create your profile in one minute and start earning XP.';
} else {
  var user = JSON.parse(savedUser);
  var level = Math.floor(user.xp / 100) + 1;
  document.getElementById('welcomeTitle').textContent = 'Welcome back, ' + user.name + '!';
  document.getElementById('welcomeText').textContent = 'You are Level ' + level + ' with ' + user.xp + ' XP. Keep helping to unlock new badges.';
  document.getElementById('welcomeButton').textContent = 'View my profile';
}