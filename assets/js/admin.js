import { auth, db } from './firebase.js';
import { onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  collection, query, orderBy, getDocs, doc, getDoc, deleteDoc
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
import { formatDate, escapeHtml } from './common.js';

const rows = document.getElementById('newsRows');
let all = [];

onAuthStateChanged(auth, async user => {
  if (!user) {
    location.href = '../login.html';
    return;
  }

  try {
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    if (!userDoc.exists() || userDoc.data().role !== 'admin') {
      await signOut(auth);
      location.href = '../login.html';
      return;
    }
    load();
  } catch (error) {
    rows.innerHTML = '<tr><td colspan="5">Gagal memeriksa akses admin. Periksa Firestore Rules.</td></tr>';
    console.error(error);
  }
});

async function load() {
  try {
    const snapshot = await getDocs(query(collection(db, 'news'), orderBy('updatedAt', 'desc')));
    all = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    document.getElementById('totalCount').textContent = all.length;
    document.getElementById('publishedCount').textContent = all.filter(item => item.status === 'published').length;
    document.getElementById('draftCount').textContent = all.filter(item => item.status === 'draft').length;
    render(all);
  } catch (error) {
    rows.innerHTML = '<tr><td colspan="5">Gagal memuat berita. Periksa Firestore Rules.</td></tr>';
    console.error(error);
  }
}

function render(items) {
  rows.innerHTML = items.map(item => `
    <tr>
      <td><b>${escapeHtml(item.title)}</b></td>
      <td>${escapeHtml(item.category || '-')}</td>
      <td><span class="status ${item.status === 'published' ? 'published' : 'draft'}">${item.status === 'published' ? 'Terbit' : 'Draft'}</span></td>
      <td>${formatDate(item.updatedAt)}</td>
      <td class="actions">
        <a href="editor.html?id=${encodeURIComponent(item.id)}">Edit</a>
        <button data-id="${escapeHtml(item.id)}" class="delete-btn">Hapus</button>
      </td>
    </tr>
  `).join('') || '<tr><td colspan="5">Belum ada berita.</td></tr>';

  rows.querySelectorAll('.delete-btn').forEach(button => {
    button.onclick = () => remove(button.dataset.id);
  });
}

async function remove(id) {
  if (!confirm('Hapus berita ini secara permanen?')) return;
  try {
    await deleteDoc(doc(db, 'news', id));
    // File gambar berada di hosting eksternal; penghapusan berita tidak menghapus file gambar.
    await load();
  } catch (error) {
    alert('Gagal menghapus berita. Periksa hak akses admin.');
    console.error(error);
  }
}

document.getElementById('adminSearch').addEventListener('input', event => {
  const value = event.target.value.toLowerCase();
  render(all.filter(item => (item.title || '').toLowerCase().includes(value)));
});

document.getElementById('logoutBtn').onclick = async () => {
  await signOut(auth);
  location.href = '../login.html';
};
