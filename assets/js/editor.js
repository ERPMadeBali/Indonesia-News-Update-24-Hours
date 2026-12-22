import { auth, db } from './firebase.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
  doc, getDoc, setDoc, addDoc, collection, serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';
import { slugify } from './common.js';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const editId = params.get('id');
let current = null;
let uid = null;

function validImageUrl(value) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

function showImagePreview(url) {
  const preview = $('imagePreview');
  preview.replaceChildren();
  if (!url) {
    preview.textContent = 'Pratinjau gambar akan tampil di sini setelah URL dimasukkan.';
    return;
  }
  if (!validImageUrl(url)) {
    preview.textContent = 'URL tidak valid. Masukkan tautan gambar yang diawali http:// atau https://.';
    return;
  }
  const img = document.createElement('img');
  img.alt = 'Pratinjau foto berita';
  img.loading = 'lazy';
  img.referrerPolicy = 'no-referrer';
  img.src = url;
  img.onerror = () => {
    preview.textContent = 'Gambar tidak dapat dimuat. Periksa apakah URL merupakan tautan langsung dan dapat diakses publik.';
  };
  preview.appendChild(img);
}

onAuthStateChanged(auth, async user => {
  if (!user) {
    location.href = '../login.html';
    return;
  }
  uid = user.uid;
  try {
    const userSnapshot = await getDoc(doc(db, 'users', uid));
    if (!userSnapshot.exists() || userSnapshot.data().role !== 'admin') {
      location.href = '../login.html';
      return;
    }
    if (editId) await load();
  } catch (error) {
    $('editorMessage').textContent = 'Gagal memeriksa akses admin: ' + error.message;
  }
});

async function load() {
  try {
    const snapshot = await getDoc(doc(db, 'news', editId));
    if (!snapshot.exists()) {
      $('editorMessage').textContent = 'Berita tidak ditemukan.';
      return;
    }
    current = snapshot.data();
    $('editorHeading').textContent = 'Edit Berita';
    $('title').value = current.title || '';
    $('excerpt').value = current.excerpt || '';
    $('category').value = current.category || 'Nasional';
    $('author').value = current.author || 'Redaksi';
    $('body').value = current.body || '';
    $('status').value = current.status || 'draft';
    $('seo').value = current.seoDescription || '';
    $('coverUrl').value = current.coverUrl || '';
    showImagePreview($('coverUrl').value.trim());
  } catch (error) {
    $('editorMessage').textContent = 'Gagal memuat berita: ' + error.message;
  }
}

$('coverUrl').addEventListener('input', event => {
  showImagePreview(event.target.value.trim());
});

$('newsForm').addEventListener('submit', async event => {
  event.preventDefault();
  const button = $('saveBtn');
  button.disabled = true;
  button.textContent = 'Menyimpan…';
  $('editorMessage').textContent = '';

  try {
    const title = $('title').value.trim();
    const status = $('status').value;
    const coverUrl = $('coverUrl').value.trim();

    if (!validImageUrl(coverUrl)) {
      throw new Error('URL gambar tidak valid. Gunakan tautan http:// atau https://.');
    }

    const data = {
      title,
      slug: slugify(title),
      excerpt: $('excerpt').value.trim(),
      category: $('category').value,
      author: $('author').value.trim() || 'Redaksi',
      body: $('body').value.trim(),
      status,
      coverUrl,
      seoDescription: $('seo').value.trim(),
      updatedAt: serverTimestamp(),
      updatedBy: uid
    };

    if (status === 'published') {
      if (!current?.publishedAt) data.publishedAt = serverTimestamp();
      else data.publishedAt = current.publishedAt;
    } else {
      data.publishedAt = null;
    }

    if (editId) {
      await setDoc(doc(db, 'news', editId), data, { merge: true });
    } else {
      data.createdAt = serverTimestamp();
      data.createdBy = uid;
      await addDoc(collection(db, 'news'), data);
    }

    location.href = 'index.html';
  } catch (error) {
    $('editorMessage').textContent = 'Gagal menyimpan berita: ' + error.message;
    console.error(error);
  } finally {
    button.disabled = false;
    button.textContent = 'Simpan Berita';
  }
});
