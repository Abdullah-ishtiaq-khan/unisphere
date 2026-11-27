var defaultResources = [
  { id: 1, title: 'Binary Trees Summary', course: 'Data Structures', type: 'Summary', author: 'Sara', description: 'Short summary of tree types, traversals and common exam questions.', total: 18, count: 4 },
  { id: 2, title: 'SQL Joins Cheat Sheet', course: 'Databases', type: 'Notes', author: 'Khalid', description: 'Examples of inner, left and right joins with simple tables.', total: 14, count: 3 },
  { id: 3, title: 'Calculus 2 Practice Set', course: 'Calculus', type: 'Practice questions', author: 'Hamad', description: 'Twenty integration problems from easy to hard, with answers.', total: 9, count: 2 },
  { id: 4, title: 'Python for Beginners', course: 'Programming', type: 'Website', author: 'Mariam', description: 'A free website with small lessons and exercises for new programmers.', total: 20, count: 5 }
];

var resources = JSON.parse(localStorage.getItem('unisphereResources'));
if (resources === null) {
  resources = defaultResources;
}

var savedList = JSON.parse(localStorage.getItem('unisphereSaved'));
if (savedList === null) {
  savedList = [];
}

var ratedList = JSON.parse(localStorage.getItem('unisphereRated'));
if (ratedList === null) {
  ratedList = [];
}

var currentFilter = 'All';

function saveData() {
  localStorage.setItem('unisphereResources', JSON.stringify(resources));
  localStorage.setItem('unisphereSaved', JSON.stringify(savedList));
  localStorage.setItem('unisphereRated', JSON.stringify(ratedList));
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

function showResources() {
  var search = document.getElementById('resSearch').value.toLowerCase();
  var html = '';

  for (var i = 0; i < resources.length; i++) {
    var r = resources[i];
    var text = (r.title + ' ' + r.course + ' ' + r.description).toLowerCase();

    if (text.indexOf(search) === -1) {
      continue;
    }
    if (currentFilter === 'Saved' && savedList.indexOf(r.id) === -1) {
      continue;
    }
    if (currentFilter !== 'All' && currentFilter !== 'Saved' && r.type !== currentFilter) {
      continue;
    }

    var average = 0;
    var ratingText = 'No ratings yet';
    if (r.count > 0) {
      average = r.total / r.count;
      ratingText = average.toFixed(1) + ' (' + r.count + ' ratings)';
    }

    var stars = '';
    for (var s = 1; s <= 5; s++) {
      var starClass = 'star';
      if (s <= Math.round(average)) {
        starClass = 'star on';
      }
      stars = stars + '<button class="' + starClass + '" data-id="' + r.id + '" data-star="' + s + '">&#9733;</button>';
    }

    var saveClass = 'btn btn-glass';
    var saveText = 'Save';
    if (savedList.indexOf(r.id) !== -1) {
      saveClass = 'btn btn-primary';
      saveText = 'Saved';
    }

    html = html + '<article class="glass group-card">';
    html = html + '<h3>' + cleanText(r.title) + '</h3>';
    html = html + '<div class="post-head"><span class="tag">' + cleanText(r.course) + '</span>';
    html = html + '<span class="tag">' + cleanText(r.type) + '</span></div>';
    html = html + '<p>' + cleanText(r.description) + '</p>';
    html = html + '<small class="muted-text">Shared by ' + cleanText(r.author) + '</small>';
    html = html + '<div class="stars">' + stars + '<span class="muted-text">' + ratingText + '</span></div>';
    html = html + '<button class="' + saveClass + '" data-save="' + r.id + '">' + saveText + '</button>';
    html = html + '</article>';
  }

  if (html === '') {
    html = '<p class="muted-text">No resources found.</p>';
  }

  document.getElementById('resourceList').innerHTML = html;
}

document.getElementById('resourceList').addEventListener('click', function (event) {
  var target = event.target;

  if (target.dataset.star) {
    var id = Number(target.dataset.id);
    var stars = Number(target.dataset.star);

    if (ratedList.indexOf(id) !== -1) {
      document.getElementById('resMsg').textContent = 'You already rated this resource.';
      return;
    }

    for (var i = 0; i < resources.length; i++) {
      if (resources[i].id === id) {
        resources[i].total = resources[i].total + stars;
        resources[i].count = resources[i].count + 1;
      }
    }
    ratedList.push(id);
    saveData();

    if (giveXp(5)) {
      document.getElementById('resMsg').textContent = 'Thanks for rating! +5 XP';
    } else {
      document.getElementById('resMsg').textContent = 'Thanks for rating! Create a profile to earn XP.';
    }
    showResources();
  }

  if (target.dataset.save) {
    var saveId = Number(target.dataset.save);
    var position = savedList.indexOf(saveId);

    if (position !== -1) {
      savedList.splice(position, 1);
    } else {
      savedList.push(saveId);
    }
    saveData();
    showResources();
  }
});

document.getElementById('resSearch').addEventListener('input', showResources);

var filterButtons = document.querySelectorAll('.filter-btn');
for (var b = 0; b < filterButtons.length; b++) {
  filterButtons[b].addEventListener('click', function () {
    for (var c = 0; c < filterButtons.length; c++) {
      filterButtons[c].classList.remove('active');
    }
    this.classList.add('active');
    currentFilter = this.dataset.filter;
    showResources();
  });
}

document.getElementById('resCourse').addEventListener('change', function () {
  var otherBox = document.getElementById('otherResCourse');
  if (this.value === 'other') {
    otherBox.hidden = false;
  } else {
    otherBox.hidden = true;
    otherBox.value = '';
  }
});

document.getElementById('resourceForm').addEventListener('submit', function (event) {
  event.preventDefault();

  var title = document.getElementById('resTitle').value.trim();
  var course = document.getElementById('resCourse').value;
  if (course === 'other') {
    course = document.getElementById('otherResCourse').value.trim();
  }
  var type = document.getElementById('resType').value;
  var description = document.getElementById('resDescription').value.trim();
  var error = document.getElementById('resError');

  if (title.length < 3) {
    error.textContent = 'Title must be at least 3 characters.';
    return;
  }
  if (course.length < 2) {
    error.textContent = 'Please choose a course or write your own.';
    return;
  }
  if (type === '') {
    error.textContent = 'Please choose a type.';
    return;
  }
  if (description.length < 10) {
    error.textContent = 'Please describe the resource in at least 10 characters.';
    return;
  }

  error.textContent = '';

  var user = getUser();
  var authorName = 'Guest';
  if (user !== null) {
    authorName = user.name;
  }

  resources.push({
    id: Date.now(),
    title: title,
    course: course,
    type: type,
    author: authorName,
    description: description,
    total: 0,
    count: 0
  });
  saveData();

  if (giveXp(20)) {
    document.getElementById('resMsg').textContent = 'Resource shared! +20 XP';
  } else {
    document.getElementById('resMsg').textContent = 'Resource shared! Create a profile to earn XP.';
  }

  document.getElementById('resourceForm').reset();
  document.getElementById('otherResCourse').hidden = true;
  showResources();
});

showResources();