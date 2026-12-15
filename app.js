//Use closures to store form data without global variables

//Shortcut function to get id
const getId = (id) => document.getElementById(id);

//-----------------------------User profile card--------------------------------

//userProfile empty object holder or stored json

let userProfile = JSON.parse(localStorage.getItem('userProfile')) || {};
function createUserProfile() {
   const updateProfile = () => {
      getId('display-name').textContent = userProfile.name;
      getId('display-email').textContent = userProfile.email;
      getId('display-color-box').style.background = userProfile.color;
      getId('display-color-label').textContent = userProfile.color;
   };
   if (userProfile.name) {
      document.documentElement.style.setProperty(
         '--favColor',
         userProfile.color,
      );
      updateProfile();
   }
   getId('user-form').addEventListener('submit', (event) => {
      event.preventDefault();
      const name = getId('name').value.trim();
      const email = getId('email').value.trim();
      const color = getId('color').value;

      //Inputs validation

      function validateForm() {
         try {
            if (!name || !email) {
               throw new Error('All fields are required!');
            }
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
               throw new Error('Invalid email format.');
            } //test email input with regex
            return;
         } catch (error) {
            return error.message;
         }
      }

      //Call the validation, if there is error end the function early and do not update
      const error = validateForm();
      getId('error').textContent = error || '';
      if (error) return;
      userProfile = { name, email, color };
      localStorage.setItem('userProfile', JSON.stringify(userProfile));
      logAction('Profile updated');
      document.documentElement.style.setProperty('--favColor', color);
      updateProfile();
      updateTime();
   });
}

createUserProfile();

//-------------------------------Fetch user API cards-----------------------------

const API = 'https://jsonplaceholder.typicode.com/users';

//saved favorite to local storage
const saveFavsLocal = () => {
   localStorage.setItem('favUsers', JSON.stringify(favUsers));
};

//load saved array
const loadFavs = () => {
   const savedFavs = JSON.parse(localStorage.getItem('favUsers'));
   return savedFavs || [];
};

let favUsers = loadFavs();
let users = [];
let fetchedUser = null;
let userView = 'detail';

//check if favorite card has users
const isFav = (id) => favUsers.filter((u) => u.id === id).length > 0;

//show fetched user in profile card or return default profile
function showProfile(user) {
   getId('display-name').textContent = user
      ? user.name
      : userProfile.name || 'Quang Vo';
   getId('display-email').textContent = user
      ? user.email
      : userProfile.email || 'voqd@vcu.edu';
}

// fetch random user
async function fetchRandomUser() {
   getId('user-list').textContent = 'Loading...';

   try {
      const res = await fetch(API);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      users = await res.json();
      getId('user-list').textContent = ''; // clear loading

      const user = users[Math.floor(Math.random() * users.length)]; //randomize
      selectUser(user);
      logAction(`Fetched user: ${user.name}`);
   } catch (error) {
      getId('user-list').textContent =
         'Could not load user. Please try again later.';
   }
}

//show all users for the view all btn
async function showAllUsers() {
   getId('user-list').textContent = 'Loading...';

   try {
      const res = await fetch(API);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      users = await res.json();
      getId('user-list').textContent = ''; // clear loading

      userView = 'list';
      showUsers();
   } catch (error) {
      getId('user-list').textContent =
         'Could not load users. Please try again later.';
   }
}

//show full details if userView is detail
function filterUsers() {
   if (userView === 'list') {
      return users;
   } else if (fetchedUser) {
      return [fetchedUser];
   } else {
      return [];
   }
}

function showUsers() {
   const activeArray = filterUsers(); //show current view of users array

   if (!activeArray.length) {
      getId('user-list').textContent = 'No results found';
      return;
   }

   const item = activeArray.map(
      (u) => (userView === 'list' ? addUserRow(u) : addUserDetail(u)), //build list
   );
   getId('user-list').innerHTML = '';
   getId('user-list').append(...item);
}

//show favorites card
function showFavs() {
   if (!favUsers.length) {
      getId('fav-list').textContent = 'No favorite user';
      return;
   }

   const item = favUsers.map((u) => addUserRow(u)); //for every favorite, build a <li> element
   getId('fav-list').innerHTML = '';
   getId('fav-list').append(...item);
}

//update profile card with fetched user
function selectUser(user) {
   fetchedUser = user;
   userView = 'detail';
   showProfile(user);
   showUsers();
}
//clear all favorites
getId('clearbtnfav').addEventListener('click', () => {
   favUsers = [];
   saveFavsLocal();
   logAction('Cleared favorite users');
   showUsers();
   showFavs();
});
//clear fetched user
function clearFetchedUser() {
   fetchedUser = null;
   userView = 'detail';
   showProfile(null);
   showUsers();
   logAction('Cleared fetched user');
}

//star button w animation
function addStar(u) {
   const fav = isFav(u.id); //check once, reuse
   const btn = document.createElement('button');
   btn.type = 'button';
   btn.className = fav ? 'star on' : 'star';
   btn.title = fav ? 'Remove favorite' : 'Add favorite';
   btn.innerHTML = '<i class="ti ti-star"></i>';
   btn.addEventListener('click', () => toggleFav(u));
   return btn;
}

//add or remove a favorite, save, refresh both cards
function toggleFav(u) {
   if (isFav(u.id)) {
      favUsers = favUsers.filter((x) => x.id !== u.id); //keep every user except the clicked one
      logAction(`Removed favorite: ${u.name}`);
   } else {
      favUsers.push(u);
      logAction(`Favorited user: ${u.name}`);
   }
   saveFavsLocal();
   showUsers();
   showFavs();
}

//one line per user
function addUserRow(u) {
   const li = document.createElement('li');
   li.className = 'user-row';
   if (fetchedUser && fetchedUser.id === u.id) li.classList.add('selected');

   li.innerHTML = `
         <span class="user-info" title="Show this user"><strong></strong> <small></small></span>`;

   li.querySelector('strong').textContent = u.name;
   li.querySelector('small').textContent = u.email;

   li.querySelector('.user-info').addEventListener('click', () => {
      selectUser(u);
      logAction(`Selected user: ${u.name}`);
   });

   li.appendChild(addStar(u));
   return li;
}

//full details of one user
function addUserDetail(u) {
   const li = document.createElement('li');
   li.className = 'user-detail';

   li.innerHTML = `
         <div class="user-head">
            <span class="user-info"><strong></strong> <small></small></span>
         </div>`;

   li.querySelector('strong').textContent = u.name;
   li.querySelector('small').textContent = u.email;
   li.querySelector('.user-head').appendChild(addStar(u));

   //[icon, text] for each detail line
   const fields = [
      ['ti-at', u.username],
      ['ti-phone', u.phone],
      ['ti-world', u.website],
      [
         'ti-map-pin',
         `${u.address.street}, ${u.address.suite}, ${u.address.city} ${u.address.zipcode}`,
      ],
      ['ti-building', u.company.name],
      ['ti-quote', u.company.catchPhrase],
   ];

   fields.forEach(([icon, text]) => {
      const p = document.createElement('p');
      p.innerHTML = `<i class="ti ${icon}"></i>`;
      p.append(text); //text node, safe like textContent
      li.appendChild(p);
   });

   return li;
}

getId('fetchbtn').addEventListener('click', fetchRandomUser);
getId('clearbtn').addEventListener('click', clearFetchedUser);
getId('view-all-btn').addEventListener('click', showAllUsers);

showUsers();
showFavs();

//-------------------------Update all features of the clock card using closures----------------------

function updateTime() {
   const now = new Date();
   const h = now.getHours();
   const m = now.getMinutes();
   const s = now.getSeconds();
   const day = now.getDate();
   const month = now.getMonth();
   const year = now.getFullYear();
   const weekday = now.getDay();

   const months = [
      'January',
      'February',
      'March',
      'April',
      'May',
      'June',
      'July',
      'August',
      'September',
      'October',
      'November',
      'December',
   ];
   const days = [
      'Sunday',
      'Monday',
      'Tuesday',
      'Wednesday',
      'Thursday',
      'Friday',
      'Saturday',
   ];

   const is24hr = getId('switch').checked;

   let hr = h;
   let ampm = '';

   //Check if using 24hr format, if not check if AM or PM
   function checkHr() {
      if (!is24hr) {
         if (hr >= 12) {
            ampm = 'PM';
         } else {
            ampm = 'AM';
         }
         if (hr === 0) {
            hr = 12;
         } else if (hr > 12) {
            hr = hr - 12;
         }
      }
      return hr;
   }
   checkHr();

   //Check if time is single digit and add 0 in front
   function checkTime(i) {
      if (i < 10) {
         i = '0' + i;
      }
      return i;
   }

   //Check for time of day to update greeting
   function updateGreetings(hr) {
      if (hr < 12) {
         return 'Good morning';
      } else if (hr < 18) {
         return 'Good afternoon';
      } else {
         return 'Good evening';
      }
   }

   //Update time on web
   getId('time').textContent =
      `${checkTime(hr)}:${checkTime(m)}:${checkTime(s)}`;

   //Update AM or PM
   getId('ampm').textContent = ampm;

   //Update greetings based on time of day
   getId('greetings').textContent =
      `${updateGreetings(h)}, ${(userProfile.name || 'Quang').split(' ')[0]}`;

   //Update date and weekday
   getId('date').textContent = `${months[month]} ${day}, ${year}`;
   getId('weekday').textContent = days[weekday];
}

getId('switch').checked = localStorage.getItem('is24hr') === 'true';
updateTime();
setInterval(updateTime, 1000);
getId('switch').addEventListener('change', () => {
   localStorage.setItem('is24hr', getId('switch').checked);
   logAction(`Clock set to ${getId('switch').checked ? '24-hour' : '12-hour'}`);
   updateTime();
});

//------------------------------Bookmarks Card--------------------------------

//Express endpoint for bookmarks
const ITEMS_API = '/api/items';

let links = [];
let sortType = 'recent';
const linkList = getId('link-list');

const sortBtn = document.querySelectorAll('.sort-btn');

//make a copy of links by the current sort selection using spread operator, links[] keeps the order added
function sortLinks() {
   if (sortType === 'az') {
      return [...links].sort((a, b) => a.name.localeCompare(b.name));
   } else if (sortType === 'za') {
      return [...links].sort((a, b) => b.name.localeCompare(a.name));
   } else {
      return [...links].reverse(); //newest first
   }
}

//show the links after sorting
function showLinks() {
   const sortedArray = sortLinks(); //current sort of links array
   const item = sortedArray.map((l) => addLink(l)); //for every array item, build a <li> element
   linkList.innerHTML = '';
   linkList.append(...item);
}

//show a bookmark error, clear after 3 seconds
function showLinkError(message) {
   getId('link-error').textContent = message;

   setTimeout(() => {
      getId('link-error').textContent = '';
   }, 3000);
}

//get the saved bookmarks from the server
async function fetchLinks() {
   linkList.textContent = 'Loading...';

   try {
      const res = await fetch(ITEMS_API);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      links = await res.json();
      showLinks();
   } catch (error) {
      linkList.textContent =
         'Could not load bookmarks. Please try again later.';
   }
}

//Read inputs, validate, send the new bookmark to the server, display
getId('link-form').addEventListener('submit', async (e) => {
   e.preventDefault();
   const name = getId('link-name').value.trim();
   const url = getId('link-url')
      .value.trim()
      .replace(/^https?:\/\//, ''); //clean link with regex

   if (!name || !url.includes('.')) {
      showLinkError('Enter a name and a valid URL');
      return;
   }

   getId('add-link').disabled = true; //prevent double submit
   getId('add-link').textContent = 'Adding...';

   try {
      const res = await fetch(ITEMS_API, {
         method: 'POST',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ name, url }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      links.push(await res.json()); //server returns the object with its id
      logAction(`Added bookmark: ${name}`);
      getId('link-name').value = '';
      getId('link-url').value = '';
      getId('link-error').textContent = '';
      showLinks();
   } catch (error) {
      showLinkError('Could not add bookmark. Please try again.');
   } finally {
      getId('add-link').disabled = false;
      getId('add-link').textContent = 'Add link';
   }
});

//Add each link, link has name and delete button
function addLink(l) {
   const li = document.createElement('li');

   li.innerHTML = `
         <a target="_blank"></a>
         <button type="button"><i class="ti ti-x"></i></button>`;

   li.querySelector('a').textContent = l.name;
   li.querySelector('a').href = `https://${l.url}`;

   li.querySelector('button').addEventListener('click', async () => {
      try {
         const res = await fetch(`${ITEMS_API}/${l.id}`, { method: 'DELETE' });
         if (!res.ok) throw new Error(`HTTP ${res.status}`);

         links = links.filter((x) => x.id !== l.id); //keep every link except the clicked one
         logAction(`Removed bookmark: ${l.name}`);
         li.remove(); //remove list element
      } catch (error) {
         showLinkError('Could not remove bookmark. Please try again.');
      }
   });

   return li;
}

//loop through all 3 button and listen for click, call showlink function
sortBtn.forEach((btn) => {
   btn.addEventListener('click', () => {
      sortType = btn.dataset.sort;
      sortBtn.forEach((bttn) => bttn.classList.remove('showing'));
      btn.classList.add('showing');
      showLinks();
   });
});

fetchLinks();

//----------------------To-do List card-------------------------

//saved to local storage
const saveTasksLocal = () => {
   localStorage.setItem('tasks', JSON.stringify(tasks));
};

//load saved array
const loadTasks = () => {
   const savedTasks = JSON.parse(localStorage.getItem('tasks'));
   return savedTasks || [];
};

let tasks = loadTasks();
let id = 0;

if (tasks.length) {
   id = tasks[tasks.length - 1].id + 1;
}

let view = 'all';
const list = getId('list');
const filterBtn = document.querySelectorAll('#filter .filter-btn');

//Filter the task by its status, show all by default. Start blank
function filterTasks() {
   if (view === 'active') {
      return tasks.filter((task) => task.completed === false);
   } else if (view === 'completed') {
      return tasks.filter((task) => task.completed === true);
   } else {
      return tasks;
   }
}

// Show the tasks after filtering, start blank

function showTask() {
   const activeArray = filterTasks(); //show current filter of tasks array
   const item = activeArray.map((t) => addTask(t)); //for every array item, build a <li> element
   list.innerHTML = '';
   list.append(...item);
}

//Read input text, validate, add new object to tasks[], display

getId('to-do-form').addEventListener('submit', (e) => {
   e.preventDefault();
   const text = getId('task-input').value.trim();

   try {
      if (!text) {
         throw new Error('Enter a task first');
      }

      tasks.push({ id: id, task: text, completed: false });
      id++;
      saveTasksLocal();
      logAction(`Added task: ${text}`);
      getId('task-input').value = '';
      getId('form-error').textContent = '';
      showTask();
   } catch (error) {
      getId('form-error').textContent = error.message;
      setTimeout(() => {
         getId('form-error').textContent = ''; //clear after 3 seconds
      }, 3000);
   }
});

//Add each task using template literal, task has checkbox to assign status and class, also has delete button
function addTask(t) {
   let checked = '';
   let complClass = '';
   if (t.completed) {
      checked = 'checked';
      complClass = 'completed';
   }

   const li = document.createElement('li');

   li.innerHTML = `
         <input type="checkbox" ${checked}>
         <span class="${complClass}"></span>
         <button type="button"><i class="ti ti-trash"></i></button>`;

   li.querySelector('span').textContent = t.task;

   li.querySelector('input').addEventListener('change', (e) => {
      t.completed = e.target.checked; //e.target.checked is true when event change, store to object
      saveTasksLocal();
      logAction(`${t.completed ? 'Completed' : 'Reopened'} task: ${t.task}`);
      li.querySelector('span').classList.toggle('completed', t.completed);
      setTimeout(showTask, 300); //update task list
   });

   li.querySelector('button').addEventListener('click', () => {
      tasks = tasks.filter((x) => x.id !== t.id); //check if the clicked task id matched with objects inside tasks[], if yes then remove (falsy)
      saveTasksLocal();
      logAction(`Removed task: ${t.task}`);
      li.remove(); //remove list element
   });

   return li;
}

//Filter by button , update view by looping through all 3 and listen for click
filterBtn.forEach((btn) => {
   btn.addEventListener('click', () => {
      view = btn.dataset.filter;
      filterBtn.forEach((bttn) => bttn.classList.remove('showing'));
      btn.classList.add('showing');
      showTask();
   });
});

showTask();

//-------------------------- activity log card--------------------------

//saved to local storage
const saveLogLocal = () => {
   localStorage.setItem('activityLog', JSON.stringify(activityLog));
};

//load saved array
const loadLog = () => {
   const savedLog = JSON.parse(localStorage.getItem('activityLog'));
   return savedLog || [];
};

let activityLog = loadLog();
const logList = getId('log-list');

//add newest entry to the top, keep the newest 10, save and display
function logAction(text) {
   activityLog.unshift({ text: text, time: Date.now() }); //push next object to the front
   activityLog = activityLog.slice(0, 10);
   saveLogLocal();
   showLog();
}

//build one <li> per instance with the message and the time
function addLogItem(i) {
   const li = document.createElement('li');

   //template literal again
   li.innerHTML = `
         <time></time>
         <span></span>
         `;

   li.querySelector('span').textContent = i.text;
   li.querySelector('time').textContent = new Date(i.time).toLocaleString(
      //turn browser time into string
      [],
      { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }, //with defined format
   );

   return li;
}

// make new item array as map of activityLog and show all entries
function showLog() {
   const item = activityLog.map((i) => addLogItem(i));
   logList.innerHTML = '';
   logList.append(...item);
}

//clear the whole log
getId('clear-log').addEventListener('click', () => {
   activityLog = [];
   saveLogLocal();
   showLog();
});

showLog();

//------------------------------Server message--------------------------------

//show the GREETING environment variable from the server
async function fetchMessage() {
   try {
      const res = await fetch('/api/message');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      getId('server-message').textContent = data.message;
   } catch (error) {
      getId('server-message').textContent = 'Server message unavailable';
   }
}

fetchMessage();
