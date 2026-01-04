import './style.css'

const noteInput = document.getElementById('note-input');
const addBtn = document.getElementById('add-btn');
const notesGrid = document.getElementById('notes-grid');
const errorMsg = document.getElementById('error-msg');

let notes = JSON.parse(localStorage.getItem('notes')) || [];

function saveNotes() {
  localStorage.setItem('notes', JSON.stringify(notes));
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function createNoteElement(note) {
  const div = document.createElement('div');
  div.className = 'note-card';
  div.innerHTML = `
    <div class="note-content" id="content-${note.id}">${escapeHtml(note.content)}</div>
    <div class="note-footer">
      <span class="note-date">${formatDate(note.timestamp)}</span>
      <div class="note-actions">
        <button class="icon-btn edit-btn" data-id="${note.id}">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
        </button>
        <button class="icon-btn delete-btn" data-id="${note.id}">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
        </button>
      </div>
    </div>
  `;

  // Event Listeners
  const deleteBtn = div.querySelector('.delete-btn');
  deleteBtn.addEventListener('click', () => deleteNote(note.id));

  const editBtn = div.querySelector('.edit-btn');
  editBtn.addEventListener('click', () => toggleEdit(note.id, div));

  return div;
}

function renderNotes() {
  notesGrid.innerHTML = '';
  // Sort by newest first
  const sortedNotes = [...notes].sort((a, b) => b.timestamp - a.timestamp);
  sortedNotes.forEach(note => {
    notesGrid.appendChild(createNoteElement(note));
  });
}

function addNote() {
  const content = noteInput.value.trim();
  
  if (!content) {
    errorMsg.classList.remove('hidden');
    setTimeout(() => errorMsg.classList.add('hidden'), 3000);
    return;
  }

  const newNote = {
    id: Date.now(),
    content,
    timestamp: Date.now()
  };

  notes.push(newNote);
  saveNotes();
  renderNotes();
  noteInput.value = '';
  errorMsg.classList.add('hidden');
}

function deleteNote(id) {
  if(confirm('Are you sure you want to delete this note?')) {
    notes = notes.filter(note => note.id !== id);
    saveNotes();
    renderNotes();
  }
}

function toggleEdit(id, cardElement) {
  const contentDiv = cardElement.querySelector('.note-content');
  const editBtn = cardElement.querySelector('.edit-btn');
  const isEditing = contentDiv.getAttribute('contenteditable') === 'true';

  if (isEditing) {
    // Save changes
    const newContent = contentDiv.innerText.trim();
    if (newContent) {
      const noteIndex = notes.findIndex(n => n.id === id);
      if (noteIndex !== -1) {
        notes[noteIndex].content = newContent;
        notes[noteIndex].timestamp = Date.now(); // Update timestamp on edit? Maybe keep original creation time or update. Let's update.
        saveNotes();
      }
    }
    contentDiv.removeAttribute('contenteditable');
    contentDiv.blur();
    editBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`;
    renderNotes(); // Re-render to update timestamp and clean up
  } else {
    // Enable edit
    contentDiv.setAttribute('contenteditable', 'true');
    contentDiv.focus();
    // Move cursor to end
    const range = document.createRange();
    const sel = window.getSelection();
    range.selectNodeContents(contentDiv);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);

    editBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
  }
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

addBtn.addEventListener('click', addNote);
noteInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    addNote();
  }
});

// Initial render
renderNotes();
