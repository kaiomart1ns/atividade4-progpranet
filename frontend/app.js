const BASE_URL = window.BASE_API_URL || 'http://localhost:4000';
const RESOURCE = '/cursos';

async function fetchCursos(){
  const res = await fetch(BASE_URL + RESOURCE);
  if(!res.ok) throw new Error('Erro ao buscar cursos: ' + res.status);
  return res.json();
}

async function createCurso(data){
  const res = await fetch(BASE_URL + RESOURCE, {
    method: 'POST',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(data)
  });
  if(!res.ok) throw new Error('Erro ao criar curso: ' + res.status);
  return res.json();
}

async function updateCurso(id, data){
  const res = await fetch(BASE_URL + RESOURCE + '/' + id, {
    method: 'PUT',
    headers: {'Content-Type':'application/json'},
    body: JSON.stringify(data)
  });
  if(!res.ok) throw new Error('Erro ao atualizar curso: ' + res.status);
  return res.json();
}

async function deleteCurso(id){
  const res = await fetch(BASE_URL + RESOURCE + '/' + id, { method: 'DELETE' });
  if(!res.ok) throw new Error('Erro ao deletar curso: ' + res.status);
  return res.json();
}

function showAlert(message, type='success'){
  const alerts = document.getElementById('alerts');
  const el = document.createElement('div');
  el.className = 'alert alert-' + (type==='success' ? 'success' : 'danger') + ' alert-dismissible fade show';
  el.role = 'alert';
  el.innerHTML = message + '<button type="button" class="btn-close" data-bs-dismiss="alert"></button>';
  alerts.appendChild(el);
  setTimeout(()=>{ try{ el.remove(); }catch(e){} }, 5000);
}

function validateForm(data){
  if(!data.titulo || data.titulo.trim().length < 3) return 'Título deve ter ao menos 3 caracteres.';
  if(data.duracao && Number(data.duracao) <= 0) return 'Duração deve ser maior que zero.';
  if(data.preco && Number(data.preco) < 0) return 'Preço inválido.';
  return null;
}

function formatDate(d){
  if(!d) return '';
  const dt = new Date(d);
  if(isNaN(dt)) return d;
  return dt.toLocaleDateString();
}

function fillTable(cursos){
  const tbody = document.querySelector('#cursosTable tbody');
  tbody.innerHTML = '';
  cursos.forEach(c => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${c.id ?? c.ID ?? ''}</td>
                    <td>${c.titulo ?? ''}</td>
                    <td>${formatDate(c.inicio)}</td>
                    <td>${c.duracao ?? ''}</td>
                    <td>${c.preco ?? ''}</td>
                    <td>${c.instrutor ?? ''}</td>
                    <td>${c.vagas ?? ''}</td>
                    <td>
                      <button class="btn btn-sm btn-outline-primary" data-id="${c.id ?? c.ID ?? ''}" onclick="editCurso(event)">Editar</button>
                      <button class="btn btn-sm btn-outline-danger" data-id="${c.id ?? c.ID ?? ''}" onclick="removeCurso(event)">Excluir</button>
                    </td>`;
    tbody.appendChild(tr);
  });
}

async function loadAndRender(){
  try{
    const cursos = await fetchCursos();
    fillTable(cursos);
  }catch(err){
    showAlert(err.message, 'error');
  }
}

function clearForm(){
  document.getElementById('cursoForm').reset();
  document.getElementById('cursoId').value = '';
  document.getElementById('formFeedback').textContent = '';
}

async function saveCurso(ev){
  ev.preventDefault();
  const id = document.getElementById('cursoId').value;
  const data = {
    titulo: document.getElementById('titulo').value.trim(),
    inicio: document.getElementById('inicio').value || null,
    duracao: document.getElementById('duracao').value || null,
    preco: document.getElementById('preco').value || null,
    nivel: document.getElementById('nivel').value.trim(),
    instrutor: document.getElementById('instrutor').value.trim(),
    vagas: document.getElementById('vagas').value || null,
    descricao: document.getElementById('descricao').value.trim()
  };
  const err = validateForm(data);
  if(err){
    document.getElementById('formFeedback').textContent = err;
    return;
  }
  try{
    if(id){
      await updateCurso(id, data);
      showAlert('Curso atualizado com sucesso.');
    }else{
      await createCurso(data);
      showAlert('Curso criado com sucesso.');
    }
    clearForm();
    await loadAndRender();
  }catch(e){
    showAlert(e.message, 'error');
  }
}

function editCurso(ev){
  const id = ev.target.dataset.id;
  const tr = ev.target.closest('tr');
  const cells = tr.querySelectorAll('td');
  document.getElementById('cursoId').value = id;
  document.getElementById('titulo').value = cells[1].textContent;
  document.getElementById('inicio').value = '';
  document.getElementById('duracao').value = cells[3].textContent;
  document.getElementById('preco').value = cells[4].textContent;
  document.getElementById('instrutor').value = cells[5].textContent;
  document.getElementById('vagas').value = cells[6].textContent;
  document.getElementById('descricao').value = '';
  window.scrollTo({top:0, behavior:'smooth'});
}

async function removeCurso(ev){
  if(!confirm('Confirma exclusão?')) return;
  const id = ev.target.dataset.id;
  try{
    await deleteCurso(id);
    showAlert('Curso removido.');
    await loadAndRender();
  }catch(e){
    showAlert(e.message, 'error');
  }
}

document.getElementById('cursoForm').addEventListener('submit', saveCurso);
document.getElementById('clearBtn').addEventListener('click', clearForm);

window.addEventListener('load', loadAndRender);
