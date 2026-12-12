const reportDialog=document.querySelector('#report-dialog');
document.querySelector('[data-open-report]')?.addEventListener('click',event=>{event.preventDefault();reportDialog.showModal()});
