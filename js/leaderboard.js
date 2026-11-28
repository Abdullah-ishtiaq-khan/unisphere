var sampleStudents = [
  { name: 'Sara', year: 'Senior', xp: 420 },
  { name: 'Khalid', year: 'Senior', xp: 310 },
  { name: 'Omar', year: 'Freshman', xp: 180 },
  { name: 'Mariam', year: 'Freshman', xp: 150 },
  { name: 'Hamad', year: 'Sophomore', xp: 90 },
  { name: 'Layla', year: 'Junior', xp: 60 }
];

function cleanName(text) {
  var div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showLeaderboard() {
  var list = [];

  for (var i = 0; i < sampleStudents.length; i++) {
    list.push({ name: sampleStudents[i].name, year: sampleStudents[i].year, xp: sampleStudents[i].xp, you: false });
  }

  var message = 'Create a profile to join the leaderboard.';
  var savedUser = localStorage.getItem('unisphereUser');

  if (savedUser !== null) {
    var user = JSON.parse(savedUser);
    list.push({ name: user.name, year: user.year, xp: user.xp, you: true });
  }

  list.sort(function (a, b) {
    return b.xp - a.xp;
  });

  var html = '';

  for (var j = 0; j < list.length; j++) {
    var rowClass = 'leader-row';
    var nameText = cleanName(list[j].name);

    if (list[j].you) {
      rowClass = rowClass + ' you';
      nameText = nameText + ' (You)';
      message = 'You are ranked #' + (j + 1) + ' out of ' + list.length + ' students.';
    }

    html = html + '<div class="' + rowClass + '">';
    html = html + '<span class="rank">#' + (j + 1) + '</span>';
    html = html + '<span class="leader-name">' + nameText + '<small class="muted-text"> ' + cleanName(list[j].year) + '</small></span>';
    html = html + '<strong>' + list[j].xp + ' XP</strong>';
    html = html + '</div>';
  }

  document.getElementById('leaderboard').innerHTML = html;
  document.getElementById('rankMessage').textContent = message;
}

document.addEventListener('click', showLeaderboard);
document.addEventListener('submit', showLeaderboard);

showLeaderboard();