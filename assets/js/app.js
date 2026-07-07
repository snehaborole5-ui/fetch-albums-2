const cl = console.log;

const spinner = document.getElementById('spinner');
const albumGridContainer = document.getElementById('albumGridContainer');
const albumForm = document.getElementById('albumForm');
const albumTitle = document.getElementById('albumTitle');
const userIdControl = document.getElementById('userId');
const albumStatus = document.getElementById('albumStatus');
const addAlbumBtn = document.getElementById('addAlbumBtn');
const updateAlbumBtn = document.getElementById('updateAlbumBtn');
const formTitle = document.getElementById('formTitle');
const openModalBtn = document.getElementById('openModalBtn');

const BASE_URL = `https://promise-crud-sneha-b21-default-rtdb.asia-southeast1.firebasedatabase.app`;
const ALBUM_URL = `${BASE_URL}/realalbums.json`;

let albumArr = [];

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        showConfirmButton: true,
        confirmButtonText: "OK",
        confirmButtonColor: "#3085d6"
    });
}

function tooltip() {
    $(function () {
        $('[data-toggle="tooltip"]').tooltip({ trigger: 'hover' });
    });
}

openModalBtn.addEventListener('click', () => {
    resetForm();
    $('#albumModal').modal('show');
});

function fetchAlbums() {
    spinner.classList.remove('d-none');
    fetch('https://jsonplaceholder.typicode.com/albums')
    .then((res) => res.json())
    .then((data) => {
        if (data) {
            albumArr = data.reverse().map(ele => {
                return {
                    id: String(ele.id),
                    title: ele.title,
                    userId: String((ele.userId % 10) || 10),
                    status: (ele.id % 2 === 0) ? "Public" : "Private"
                };
            });
            createAlbumsGrid(albumArr);
        } else {
            albumGridContainer.innerHTML = '';
        }
    })
    .catch((err) => {
        snackbar(err.message, 'error');
    })
    .finally(() => {
        spinner.classList.add('d-none');
    });
}

fetchAlbums();


function createAlbumsGrid(arr) {
    let result = ``;
    let totalItems = arr.length;
    
    arr.forEach((ele, index) => {
        const statusBadge = ele.status === "Public"
            ? `<span class="badge badge-success px-2 py-1"><i class="fas fa-globe mr-1"></i>Public</span>`
            : `<span class="badge badge-secondary px-2 py-1"><i class="fas fa-lock mr-1"></i>Private</span>`;

        
        result += `
            <div class="col-xl-3 col-md-4 col-sm-6 mb-4 album-card-item" id="${ele.id}">
                <div class="card h-100 shadow-sm">
                    <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                        <span class="badge badge-warning font-weight-bold card-index"># ${totalItems - index}</span>
                        <small class="text-light"><i class="fas fa-user mr-1"></i>User ${ele.userId}</small>
                    </div>
                    <div class="card-body">
                        <h6 class="card-title font-weight-bold text-primary album-card-title" 
                            style="cursor: pointer;" data-toggle="tooltip" title="Album Title: ${ele.title}">
                            ${ele.title}
                        </h6>
                        <div class="mt-3">
                            ${statusBadge}
                        </div>
                    </div>
                    <div class="card-footer bg-light d-flex justify-content-end">
                        <button class="btn btn-sm btn-info mr-2 shadow-sm" onclick="onEdit('${ele.id}')" data-toggle="tooltip" title="Edit Album"><i class="fas fa-edit"></i> Edit</button>
                        <button class="btn btn-sm btn-danger shadow-sm" onclick="onRemove('${ele.id}')" data-toggle="tooltip" title="Remove Album"><i class="fas fa-trash-alt"></i> Delete</button>
                    </div>
                </div>
            </div>`;
    });
    albumGridContainer.innerHTML = result;
    tooltip();
}

function onAlbumSubmit(ele) {
    ele.preventDefault();
    spinner.classList.remove('d-none');
    $('#albumModal').modal('hide');

    let newAlbum = {
        title: albumTitle.value,
        userId: userIdControl.value,
        status: albumStatus.value
    };

    fetch(ALBUM_URL, {
        method: 'POST',
        body: JSON.stringify(newAlbum),
        headers: {
            "Content-Type": "application/json"
        }
    })
    .then((res) => res.json())
    .then((data) => {
        newAlbum.id = data.name; 
        albumArr.unshift(newAlbum);
        createNewAlbumCardUI(newAlbum);
    })
    .catch((err) => {
        snackbar(err.message, 'error');
    })
    .finally(() => {
        spinner.classList.add('d-none');
    });
}

function createNewAlbumCardUI(res) {
    const statusBadge = res.status === "Public"
        ? `<span class="badge badge-success px-2 py-1"><i class="fas fa-globe mr-1"></i>Public</span>`
        : `<span class="badge badge-secondary px-2 py-1"><i class="fas fa-lock mr-1"></i>Private</span>`;

    let cardCol = document.createElement('div');
    cardCol.className = "col-xl-3 col-md-4 col-sm-6 mb-4 album-card-item";
    cardCol.id = res.id;

    cardCol.innerHTML = `
        <div class="card h-100 shadow-sm">
            <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                <span class="badge badge-warning font-weight-bold card-index"></span>
                <small class="text-light"><i class="fas fa-user mr-1"></i>User ${res.userId}</small>
            </div>
            <div class="card-body">
                <h6 class="card-title font-weight-bold text-primary album-card-title" 
                    style="cursor: pointer;" data-toggle="tooltip" title="Album Title: ${res.title}">
                    ${res.title}
                </h6>
                <div class="mt-3">
                    ${statusBadge}
                </div>
            </div>
            <div class="card-footer bg-light d-flex justify-content-end">
                <button class="btn btn-sm btn-info mr-2 shadow-sm" onclick="onEdit('${res.id}')" data-toggle="tooltip" title="Edit Album"><i class="fas fa-edit"></i> Edit</button>
                <button class="btn btn-sm btn-danger shadow-sm" onclick="onRemove('${res.id}')" data-toggle="tooltip" title="Remove Album"><i class="fas fa-trash-alt"></i> Delete</button>
            </div>
        </div>`;

    albumGridContainer.prepend(cardCol); 
    
    
    reIndexCards();

    albumForm.reset();
    tooltip();
    snackbar(`The New Album with Id ${res.id} Is Added Successfully!!`, 'success');
}

function onEdit(id) {
    spinner.classList.remove('d-none');
    let editId = id;
    localStorage.setItem('EditId', editId);

    let localData = albumArr.find(x => x.id == editId);

    if (localData && localData.id.includes('-')) {
        let editURl = `${BASE_URL}/realalbums/${editId}.json`;
        fetch(editURl, {
            method: 'GET',
            headers: { "Content-Type": "application/json" }
        })
        .then((res) => res.json())
        .then((data) => {
            if (data) {
                albumTitle.value = data.title || '';
                userIdControl.value = data.userId || '';
                albumStatus.value = data.status || 'Public';
                setupEditUI();
            }
        })
        .catch(err => snackbar(err.message, 'error'))
        .finally(() => spinner.classList.add('d-none'));
    } else if (localData) {
        albumTitle.value = localData.title || '';
        userIdControl.value = localData.userId || '';
        albumStatus.value = localData.status || 'Public';
        setupEditUI();
        spinner.classList.add('d-none');
    } else {
        snackbar("Album data not found!", "error");
        spinner.classList.add('d-none');
    }
}

function setupEditUI() {
    addAlbumBtn.classList.add('d-none');
    updateAlbumBtn.classList.remove('d-none');
    formTitle.innerText = "Update Album";
    $('#albumModal').modal('show');
}

function onAlbumUpdate() {
    spinner.classList.remove('d-none');
    $('#albumModal').modal('hide');
    let updateId = localStorage.getItem('EditId');

    let updateObj = {
        title: albumTitle.value,
        userId: userIdControl.value,
        status: albumStatus.value
    };

    if (updateId.includes('-')) {
        let updateUrl = `${BASE_URL}/realalbums/${updateId}.json`;
        fetch(updateUrl, {
            method: 'PUT',
            body: JSON.stringify(updateObj),
            headers: { "Content-Type": "application/json" }
        })
        .then((res) => res.json())
        .then((data) => {
            data.id = updateId;
            updateAlbumCardUI(data);
        })
        .catch((err) => snackbar(err.message, 'error'))
        .finally(() => spinner.classList.add('d-none'));
    } else {
        updateObj.id = updateId;
        let index = albumArr.findIndex(x => x.id == updateId);
        if (index !== -1) {
            albumArr[index] = updateObj;
        }
        updateAlbumCardUI(updateObj);
        spinner.classList.add('d-none');
    }
}

function updateAlbumCardUI(res) {
    let cardCol = document.getElementById(res.id);
    if (cardCol) {
        const statusBadge = res.status === "Public"
            ? `<span class="badge badge-success px-2 py-1"><i class="fas fa-globe mr-1"></i>Public</span>`
            : `<span class="badge badge-secondary px-2 py-1"><i class="fas fa-lock mr-1"></i>Private</span>`;

        let currentIndex = cardCol.querySelector('.card-index').innerText;

        cardCol.innerHTML = `
            <div class="card h-100 shadow-sm highlight-card">
                <div class="card-header bg-dark text-white d-flex justify-content-between align-items-center">
                    <span class="badge badge-warning font-weight-bold card-index">${currentIndex}</span>
                    <small class="text-light"><i class="fas fa-user mr-1"></i>User ${res.userId}</small>
                </div>
                <div class="card-body">
                    <h6 class="card-title font-weight-bold text-primary album-card-title" 
                        style="cursor: pointer;" data-toggle="tooltip" title="Album Title: ${res.title}">
                        ${res.title}
                    </h6>
                    <div class="mt-3">
                        ${statusBadge}
                    </div>
                </div>
                <div class="card-footer bg-light d-flex justify-content-end">
                    <button class="btn btn-sm btn-info mr-2 shadow-sm" onclick="onEdit('${res.id}')" data-toggle="tooltip" title="Edit Album"><i class="fas fa-edit"></i> Edit</button>
                    <button class="btn btn-sm btn-danger shadow-sm" onclick="onRemove('${res.id}')" data-toggle="tooltip" title="Remove Album"><i class="fas fa-trash-alt"></i> Delete</button>
                </div>
            </div>`;
            
        cardCol.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    resetForm();
    tooltip();
    snackbar(`The Album With Id ${res.id} Is Updated Successfully!!`, 'success');
}

function onRemove(id) {
    let removeId = id;
    localStorage.setItem('RemoveId', removeId);
    
    Swal.fire({
        title: `Are You Sure You Want To Remove Album With Id ${id} ?`,
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    })
    .then((result) => {
        if (result.isConfirmed) {
            spinner.classList.remove('d-none');
            if (removeId.includes('-')) {
                let removeURL = `${BASE_URL}/realalbums/${removeId}.json`;
                fetch(removeURL, {
                    method: 'DELETE',
                    headers: { "Content-Type": 'application/json' }
                })
                .then(() => handleRemoveCardUI(removeId))
                .catch((err) => snackbar(err.message, 'error'))
                .finally(() => spinner.classList.add('d-none'));
            } else {
                handleRemoveCardUI(removeId);
                spinner.classList.add('d-none');
            }
        }
    });
}

function handleRemoveCardUI(id) {
    const targetElement = document.getElementById(id);
    if (targetElement) {
        $(targetElement).find('[data-toggle="tooltip"]').tooltip('dispose');
        targetElement.remove();
    }
    albumArr = albumArr.filter(x => x.id != id);
    

    reIndexCards();

    snackbar(`The Album With Id ${id} Is Removed !!`, 'success');
}


function reIndexCards() {
    let cardItems = albumGridContainer.querySelectorAll('.album-card-item');
    let currentTotal = cardItems.length;
    cardItems.forEach((card, idx) => {
        let indexBadge = card.querySelector('.card-index');
        if(indexBadge) {
            indexBadge.innerText = "# " + (currentTotal - idx);
        }
    });
}

function resetForm() {
    albumForm.reset();
    addAlbumBtn.classList.remove('d-none');
    updateAlbumBtn.classList.add('d-none');
    formTitle.innerText = "Album Form";
}

albumForm.addEventListener('submit', onAlbumSubmit);
updateAlbumBtn.addEventListener('click', onAlbumUpdate);