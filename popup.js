// DOM Elements
const promptList = document.getElementById('promptList');
const searchBar = document.getElementById('searchBar');
const addBtn = document.getElementById('addBtn');
const modal = document.getElementById('modal');
const modalTitle = document.getElementById('modalTitle');
const promptTitleInput = document.getElementById('promptTitle');
const promptTagsInput = document.getElementById('promptTags');
const promptContentInput = document.getElementById('promptContent');
const saveBtn = document.getElementById('saveBtn');
const cancelBtn = document.getElementById('cancelBtn');
const emptyState = document.getElementById('emptyState');

let prompts = [];
let editingId = null;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadPrompts();
});

// Load Prompts from Storage
function loadPrompts() {
  chrome.storage.local.get(['prompts'], (result) => {
    prompts = result.prompts || [];
    renderPrompts(prompts);
  });
}

// Render Prompts to UI
function renderPrompts(items) {
  promptList.innerHTML = '';
  
  if (items.length === 0) {
    emptyState.style.display = 'block';
    return;
  }
  
  emptyState.style.display = 'none';
  
  items.forEach(prompt => {
    const card = document.createElement('div');
    card.className = 'prompt-card';
    
    const tagsHtml = prompt.tags.split(',').filter(t => t.trim()).map(tag => 
      `<span class="tag">${tag.trim()}</span>`
    ).join('');

    card.innerHTML = `
      <h3>${prompt.title}</h3>
      <div class="tags">${tagsHtml}</div>
      <p class="preview">${prompt.content}</p>
      <div class="card-actions">
        <button class="btn-small edit-btn" data-id="${prompt.id}">Edit</button>
        <button class="btn-small delete-btn" data-id="${prompt.id}">Delete</button>
        <button class="btn-small copy-btn" data-id="${prompt.id}">Copy</button>
      </div>
    `;

    // Event Listeners for buttons
    card.querySelector('.edit-btn').onclick = () => openModal(prompt);
    card.querySelector('.delete-btn').onclick = () => deletePrompt(prompt.id);
    card.querySelector('.copy-btn').onclick = () => copyToClipboard(prompt.content);

    promptList.appendChild(card);
  });
}

// Search Functionality
searchBar.addEventListener('input', (e) => {
  const query = e.target.value.toLowerCase();
  const filtered = prompts.filter(p => 
    p.title.toLowerCase().includes(query) || 
    p.content.toLowerCase().includes(query) || 
    p.tags.toLowerCase().includes(query)
  );
  renderPrompts(filtered);
});

// Modal Logic
addBtn.onclick = () => openModal();
cancelBtn.onclick = closeModal;

function openModal(prompt = null) {
  if (prompt) {
    editingId = prompt.id;
    modalTitle.innerText = 'Edit Prompt';
    promptTitleInput.value = prompt.title;
    promptTagsInput.value = prompt.tags;
    promptContentInput.value = prompt.content;
  } else {
    editingId = null;
    modalTitle.innerText = 'Add New Prompt';
    promptTitleInput.value = '';
    promptTagsInput.value = '';
    promptContentInput.value = '';
  }
  modal.classList.remove('hidden');
}

function closeModal() {
  modal.classList.add('hidden');
}

// Save Prompt
saveBtn.onclick = () => {
  const title = promptTitleInput.value.trim();
  const tags = promptTagsInput.value.trim();
  const content = promptContentInput.value.trim();

  if (!title || !content) {
    alert('Please fill in Title and Prompt content.');
    return;
  }

  if (editingId) {
    // Update existing
    prompts = prompts.map(p => p.id === editingId ? { ...p, title, tags, content } : p);
  } else {
    // Add new
    const newPrompt = {
      id: Date.now().toString(),
      title,
      tags,
      content,
      createdAt: new Date().toISOString()
    };
    prompts.push(newPrompt);
  }

  chrome.storage.local.set({ prompts }, () => {
    closeModal();
    loadPrompts();
  });
};

// Delete Prompt
function deletePrompt(id) {
  if (confirm('Are you sure you want to delete this prompt?')) {
    prompts = prompts.filter(p => p.id !== id);
    chrome.storage.local.set({ prompts }, () => {
      loadPrompts();
    });
  }
}

// Copy to Clipboard
function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    const originalBtn = event.target;
    const originalText = originalBtn.innerText;
    originalBtn.innerText = 'Copied!';
    setTimeout(() => {
      originalBtn.innerText = originalText;
    }, 2000);
  });
}
