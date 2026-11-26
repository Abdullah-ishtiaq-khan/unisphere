var defaultGroups = [
  { id: 1, name: 'Data Structures Crew', course: 'Data Structures', time: 'Weekday evenings', max: 6, members: 4, goal: 'Practice trees, linked lists and sorting together.' },
  { id: 2, name: 'Calculus Survivors', course: 'Calculus', time: 'Weekends', max: 5, members: 5, goal: 'Solve past exam problems every weekend.' },
  { id: 3, name: 'Database Beginners', course: 'Databases', time: 'Weekday mornings', max: 8, members: 3, goal: 'Learn SQL step by step and share notes.' },
  { id: 4, name: 'Python Practice Club', course: 'Programming', time: 'Weekday evenings', max: 10, members: 6, goal: 'Solve one coding problem together each session.' }
];

var groups = JSON.parse(localStorage.getItem('unisphereGroups'));
if (groups === null) {
  groups = defaultGroups;
}

var joined = JSON.parse(localStorage.getItem('unisphereJoined'));
if (joined === null) {
  joined = [];
}

function saveData() {
  localStorage.setItem('unisphereGroups', JSON.stringify(groups));
  localStorage.setItem('unisphereJoined', JSON.stringify(joined));
}

function cleanText(text) {
  var div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function getUser() {
  var saved = localStorage.getItem('unisphereUser');
  if (saved === null) {
    return null;
  }
  return JSON.parse(saved);
}

function giveXp(amount) {
  var user = getUser();
  if (user === null) {
    return false;
  }
  user.xp = user.xp + amount;
  localStorage.setItem('unisphereUser', JSON.stringify(user));
  return true;
}

function showGroups() {
  var search = document.getElementById('groupSearch').value.toLowerCase();
  var html = '';

  for (var i = 0; i < groups.length; i++) {
    var g = groups[i];
    var text = (g.name + ' ' + g.course).toLowerCase();

    if (text.indexOf(search) === -1) {
      continue;
    }

    var isJoined = joined.indexOf(g.id) !== -1;
    var isFull = g.members >= g.max;
    var percent = Math.round((g.members / g.max) * 100);

    var cardClass = 'glass group-card';
    var buttonClass = 'btn btn-primary';
    var buttonText = 'Join group';
    var disabled = '';

    if (isJoined) {
      cardClass = cardClass + ' joined';
      buttonClass = 'btn btn-glass';
      buttonText = 'Leave group';
    } else if (isFull) {
      buttonClass = 'btn btn-glass';
      buttonText = 'Group is full';
      disabled = ' disabled';
    }

    html = html + '<article class="' + cardClass + '">';
    html = html + '<h3>' + cleanText(g.name) + '</h3>';
    html = html + '<div class="post-head"><span class="tag">' + cleanText(g.course) + '</span>';
    html = html + '<span class="tag">' + cleanText(g.time) + '</span></div>';
    html = html + '<p>' + cleanText(g.goal) + '</p>';
    html = html + '<strong>' + g.members + ' / ' + g.max + ' members</strong>';
    html = html + '<div class="xp-bar"><div class="xp-fill" style="width:' + percent + '%"></div></div>';
    html = html + '<button class="' + buttonClass + '" data-id="' + g.id + '"' + disabled + '>' + buttonText + '</button>';
    html = html + '</article>';
  }

  if (html === '') {
    html = '<p class="muted-text">No groups found.</p>';
  }

  document.getElementById('groupList').innerHTML = html;
}

document.getElementById('groupList').addEventListener('click', function (event) {
  var id = Number(event.target.dataset.id);
  if (!id) {
    return;
  }

  for (var i = 0; i < groups.length; i++) {
    if (groups[i].id === id) {
      var position = joined.indexOf(id);

      if (position !== -1) {
        joined.splice(position, 1);
        groups[i].members = groups[i].members - 1;
        document.getElementById('groupMsg').textContent = 'You left the group.';
      } else if (groups[i].members < groups[i].max) {
        joined.push(id);
        groups[i].members = groups[i].members + 1;
        if (giveXp(10)) {
          document.getElementById('groupMsg').textContent = 'You joined the group! +10 XP';
        } else {
          document.getElementById('groupMsg').textContent = 'You joined the group! Create a profile to earn XP.';
        }
      }
    }
  }

  saveData();
  showGroups();
});

document.getElementById('groupSearch').addEventListener('input', showGroups);

document.getElementById('groupCourse').addEventListener('change', function () {
  var otherBox = document.getElementById('otherCourse');
  if (this.value === 'other') {
    otherBox.hidden = false;
  } else {
    otherBox.hidden = true;
    otherBox.value = '';
  }
});

document.getElementById('groupForm').addEventListener('submit', function (event) {
  event.preventDefault();

  var name = document.getElementById('groupName').value.trim();
  var course = document.getElementById('groupCourse').value;
  if (course === 'other') {
    course = document.getElementById('otherCourse').value.trim();
  }
  var time = document.getElementById('groupTime').value;
  var max = Number(document.getElementById('groupMax').value);
  var goal = document.getElementById('groupGoal').value.trim();
  var error = document.getElementById('groupError');

  if (name.length < 3) {
    error.textContent = 'Group name must be at least 3 characters.';
    return;
  }
  if (course.length < 2) {
    error.textContent = 'Please choose a course or write your own.';
    return;
  }
  if (time === '') {
    error.textContent = 'Please choose a study time.';
    return;
  }
  if (max < 2 || max > 10) {
    error.textContent = 'Maximum members must be between 2 and 10.';
    return;
  }
  if (goal.length < 10) {
    error.textContent = 'Please describe the goal in at least 10 characters.';
    return;
  }

  error.textContent = '';

  var newGroup = {
    id: Date.now(),
    name: name,
    course: course,
    time: time,
    max: max,
    members: 1,
    goal: goal
  };

  groups.push(newGroup);
  joined.push(newGroup.id);
  saveData();

  if (giveXp(20)) {
    document.getElementById('groupMsg').textContent = 'Group created! +20 XP';
  } else {
    document.getElementById('groupMsg').textContent = 'Group created! Create a profile to earn XP.';
  }

  document.getElementById('groupForm').reset();
  document.getElementById('otherCourse').hidden = true;
  showGroups();
});

showGroups();