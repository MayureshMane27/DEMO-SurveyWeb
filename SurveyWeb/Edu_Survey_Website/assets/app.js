// Simple app.js to handle localStorage signup/login and survey storage

// Helpers
function qs(sel){return document.querySelector(sel)}
function qsa(sel){return Array.from(document.querySelectorAll(sel))}

function saveOfficer(officer){
  const all = JSON.parse(localStorage.getItem('edu_officers')||'[]')
  all.push(officer)
  localStorage.setItem('edu_officers', JSON.stringify(all))
}

function findOfficerByEmail(email){
  const all = JSON.parse(localStorage.getItem('edu_officers')||'[]')
  return all.find(o=>o.email.toLowerCase()===email.toLowerCase())
}

async function hashPassword(pw){
  // Use SubtleCrypto for SHA-256 hashing (not salted in demo)
  const enc = new TextEncoder()
  const data = enc.encode(pw)
  const hashBuffer = await crypto.subtle.digest('SHA-256', data)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  return hashArray.map(b=>b.toString(16).padStart(2,'0')).join('')
}

function setLoggedIn(email){
  localStorage.setItem('edu_logged_in', email)
}

function getLoggedIn(){
  return localStorage.getItem('edu_logged_in')
}

function logout(){
  localStorage.removeItem('edu_logged_in')
  // redirect to logout page if not already there
  if(!location.pathname.endsWith('logout.html')) location.href = 'logout.html'
}

// Update nav based on login state
function refreshNav(){
  const email = getLoggedIn()
  const dashboardLink = qs('#dashboard-link')
  const logoutLink = qs('#logout-link')
  if(email){
    if(dashboardLink) dashboardLink.style.display = 'inline'
    if(logoutLink) logoutLink.style.display = 'inline'
  }else{
    if(dashboardLink) dashboardLink.style.display = 'none'
    if(logoutLink) logoutLink.style.display = 'none'
  }
}

// Signup page
const signupForm = qs('#signup-form')
if(signupForm){
  signupForm.addEventListener('submit', async (e)=>{
    e.preventDefault()
    const form = new FormData(signupForm)
    const name = form.get('name').trim()
    const email = form.get('email').trim().toLowerCase()
    const password = form.get('password')
    if(findOfficerByEmail(email)){
      alert('An account with this email already exists.')
      return
    }
    const pwHash = await hashPassword(password)
    saveOfficer({name,email,passwordHash:pwHash})
    setLoggedIn(email)
    alert('Signup successful. You are now logged in.')
    location.href = 'dashboard.html'
  })
}

// Login page
const loginForm = qs('#login-form')
if(loginForm){
  loginForm.addEventListener('submit', async (e)=>{
    e.preventDefault()
    const form = new FormData(loginForm)
    const email = form.get('email').trim().toLowerCase()
    const password = form.get('password')

    // Check if password matches the required government password
    if(password !== 'GovtEdu@789'){
      alert('Invalid password. Please use the official government password.')
      return
    }

    const off = findOfficerByEmail(email)
    if(!off){
      alert('No officer found with this email. Please signup first.')
      return
    }
    const pwHash = await hashPassword(password)
    if(pwHash !== off.passwordHash){
      alert('Incorrect password.')
      return
    }
    setLoggedIn(email)
    alert('Login successful.')
    location.href = 'dashboard.html'
  })
}

// Survey submission
const surveyForm = qs('#survey-form')
if(surveyForm){
  surveyForm.addEventListener('submit',(e)=>{
    e.preventDefault()
    const fd = new FormData(surveyForm)
    const facilities = qsa('input[name="facilities"]:checked').map(i=>i.value)
    const lackFacilities = qsa('input[name="lackFacilities"]:checked').map(i=>i.value)
    const entry = {
      id: Date.now(),
      schoolName: fd.get('schoolName'),
      district: fd.get('district'),
      students: Number(fd.get('students')||0),
      teachers: Number(fd.get('teachers')||0),
      infrastructure: fd.get('infrastructure'),
      schoolType: fd.get('schoolType'),
      schoolLevel: fd.get('schoolLevel'),
      classrooms: Number(fd.get('classrooms')||0),
      electricity: fd.get('electricity'),
      internet: fd.get('internet'),
      facilities,
      attendance: Number(fd.get('attendance')||0),
      teacherQualification: fd.get('teacherQualification'),
      lackStudentsReason: fd.get('lackStudentsReason')||'',
      lackStudentsDetails: fd.get('lackStudentsDetails')||'',
      lackFacilities,
      remarks: fd.get('remarks')||''
    }
    const all = JSON.parse(localStorage.getItem('edu_surveys')||'[]')
    all.push(entry)
    localStorage.setItem('edu_surveys', JSON.stringify(all))
    // redirect to confirmation
    location.href = 'confirmation.html'
  })
}

// Dashboard page
if(location.pathname.endsWith('dashboard.html')){
  refreshNav()
  const email = getLoggedIn()
  if(!email){
    alert('Please login as an officer to access the dashboard.')
    location.href = 'login.html'
  } else {
    const tblBody = qs('#survey-table tbody')
    const searchInput = qs('#search-input')
    const filterSelect = qs('#filter-district')
    const clearBtn = qs('#clear-storage')

    function render(){
      const all = JSON.parse(localStorage.getItem('edu_surveys')||'[]')
      // populate districts
      const districts = Array.from(new Set(all.map(s=>s.district))).sort()
      filterSelect.innerHTML = '<option value="">All districts</option>' + districts.map(d=>`<option>${d}</option>`).join('')
      // filter
      const q = (searchInput.value||'').toLowerCase()
      const f = filterSelect.value
      const filtered = all.filter(s=>{
        return (s.schoolName.toLowerCase().includes(q) || s.district.toLowerCase().includes(q)) && (f? s.district===f : true)
      })
      tblBody.innerHTML = filtered.map((s,idx)=>`<tr>
        <td>${idx+1}</td>
        <td>${escapeHtml(s.schoolName)}</td>
        <td>${escapeHtml(s.district)}</td>
        <td>${s.students}</td>
        <td>${s.teachers}</td>
        <td>${escapeHtml(s.infrastructure)}</td>
        <td>${escapeHtml(s.facilities.join(', '))}</td>
        <td>${escapeHtml(s.remarks)}</td>
      </tr>`).join('')

      // Update summary cards
      const totalSurveys = all.length
      const uniqueSchools = new Set(all.map(s => s.schoolName)).size
      const totalStudents = all.reduce((sum, s) => sum + s.students, 0)

      qs('#total-surveys').textContent = totalSurveys
      qs('#total-schools').textContent = uniqueSchools
      qs('#total-students').textContent = totalStudents
    }

    searchInput.addEventListener('input', render)
    filterSelect.addEventListener('change', render)
    clearBtn.addEventListener('click', ()=>{
      if(confirm('Delete all stored survey submissions? This cannot be undone in demo.')){
        localStorage.removeItem('edu_surveys')
        render()
      }
    })
    render()
  }
}

// Logout link handling
const logoutLink = qs('#logout-link')
if(logoutLink){
  logoutLink.addEventListener('click',(e)=>{
    // let default anchor work (goes to logout.html) but also clear login state
    localStorage.removeItem('edu_logged_in')
  })
}

// Utility: simple escape to avoid HTML injection in table rendering
function escapeHtml(unsafe){
  return unsafe
    .replaceAll('&','&amp;')
    .replaceAll('<','&lt;')
    .replaceAll('>','&gt;')
    .replaceAll('"','&quot;')
    .replaceAll("'","&#039;");
}

// Language toggle functionality
function toggleLanguage(){
  const currentLang = localStorage.getItem('edu_language') || 'en'
  const newLang = currentLang === 'en' ? 'hi' : 'en'
  localStorage.setItem('edu_language', newLang)
  applyLanguage(newLang)
  updateLanguageButton(newLang)
}

function applyLanguage(lang){
  // Simple language switching for demo
  const translations = {
    en: {
      'home': 'Home',
      'fill-survey': 'Fill Survey',
      'officer-login': 'Officer Login',
      'officer-signup': 'Officer Signup',
      'dashboard': 'Dashboard',
      'logout': 'Logout',
      'school-survey-form': 'School Survey Form',
      'submit-survey': 'Submit Survey',
      'cancel': 'Cancel'
    },
    hi: {
      'home': 'होम',
      'fill-survey': 'सर्वे भरें',
      'officer-login': 'अधिकारी लॉगिन',
      'officer-signup': 'अधिकारी साइनअप',
      'dashboard': 'डैशबोर्ड',
      'logout': 'लॉगआउट',
      'school-survey-form': 'स्कूल सर्वे फॉर्म',
      'submit-survey': 'सर्वे सबमिट करें',
      'cancel': 'रद्द करें'
    }
  }

  const t = translations[lang] || translations.en

  // Update navigation links
  qs('a[href="index.html"]')?.childNodes[1]?.nodeValue = t['home']
  qs('a[href="survey.html"]')?.childNodes[1]?.nodeValue = t['fill-survey']
  qs('a[href="login.html"]')?.childNodes[1]?.nodeValue = t['officer-login']
  qs('a[href="signup.html"]')?.childNodes[1]?.nodeValue = t['officer-signup']
  qs('#dashboard-link')?.childNodes[1]?.nodeValue = t['dashboard']
  qs('#logout-link')?.childNodes[1]?.nodeValue = t['logout']

  // Update form headings and buttons
  qs('h2')?.textContent = t['school-survey-form']
  qs('button[type="submit"]')?.childNodes[1]?.nodeValue = t['submit-survey']
  qs('.btn.outline')?.textContent = t['cancel']
}

function updateLanguageButton(lang){
  const btn = qs('#language-toggle')
  if(btn){
    btn.innerHTML = `<i class="fas fa-language"></i> ${lang.toUpperCase()}`
  }
}

// Apply saved language on page load
document.addEventListener('DOMContentLoaded', ()=>{
  const savedLang = localStorage.getItem('edu_language') || 'en'
  applyLanguage(savedLang)
  updateLanguageButton(savedLang)

  // Add language toggle event listener
  const langBtn = qs('#language-toggle')
  if(langBtn){
    langBtn.addEventListener('click', toggleLanguage)
  }
})

// Update homepage statistics
function updateHomeStats(){
  const all = JSON.parse(localStorage.getItem('edu_surveys')||'[]')
  const totalSurveys = all.length
  const uniqueSchools = new Set(all.map(s => s.schoolName)).size
  const totalStudents = all.reduce((sum, s) => sum + s.students, 0)

  const totalSurveysEl = qs('#total-surveys-home')
  const totalSchoolsEl = qs('#total-schools-home')
  const totalStudentsEl = qs('#total-students-home')

  if(totalSurveysEl) totalSurveysEl.textContent = totalSurveys
  if(totalSchoolsEl) totalSchoolsEl.textContent = uniqueSchools
  if(totalStudentsEl) totalStudentsEl.textContent = totalStudents
}

// Update stats on homepage load
if(location.pathname.endsWith('index.html') || location.pathname.endsWith('/')){
  updateHomeStats()
}

// Initial nav refresh on all pages
refreshNav()

// --- Theme toggle: light/dark ---
function applySavedTheme(){
  const t = localStorage.getItem('edu_theme') || 'light'
  document.documentElement.setAttribute('data-theme', t)
}
function toggleTheme(){
  const cur = document.documentElement.getAttribute('data-theme') || 'light'
  const next = cur === 'light' ? 'dark' : 'light'
  document.documentElement.setAttribute('data-theme', next)
  localStorage.setItem('edu_theme', next)
}
applySavedTheme()
// Add a small theme toggle button if header exists
document.addEventListener('DOMContentLoaded', ()=>{
  const h = document.querySelector('.topbar')
  if(h && !document.querySelector('#theme-toggle-btn')){
    const btn = document.createElement('button')
    btn.id = 'theme-toggle-btn'
    btn.style.marginLeft = '12px'
    btn.className = 'btn outline'
    btn.textContent = 'Toggle Theme'
    btn.addEventListener('click', toggleTheme)
    h.querySelector('nav').appendChild(btn)
  }
})
