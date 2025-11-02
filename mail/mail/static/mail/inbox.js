document.addEventListener('DOMContentLoaded', function() {

  // Use buttons to toggle between views
  document.querySelector('#inbox').addEventListener('click', () => load_mailbox('inbox'));
  document.querySelector('#sent').addEventListener('click', () => load_mailbox('sent'));
  document.querySelector('#archived').addEventListener('click', () => load_mailbox('archive'));
  document.querySelector('#compose').addEventListener('click', compose_email);

  // By default, load the inbox
  load_mailbox('inbox');
});

function compose_email() {

  // Show compose view and hide other views
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#email-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'block';

  // Clear out composition fields
  document.querySelector('#compose-recipients').value = '';
  document.querySelector('#compose-subject').value = '';
  document.querySelector('#compose-body').value = '';

  
}

function load_mailbox(mailbox) {
  
  // Show the mailbox and hide other views
  document.querySelector('#emails-view').style.display = 'block';
  document.querySelector('#email-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'none';

  // Show the mailbox name
  document.querySelector('#emails-view').innerHTML = `<h3>${mailbox.charAt(0).toUpperCase() + mailbox.slice(1)}</h3>`;

  createMailboxList(mailbox);
  
}

function createMailboxList(mailbox) {

  divEmailsView = document.querySelector('#emails-view');

  fetch(`/emails/${mailbox}`)
  .then(response => response.json())
  .then(emails => {

      emails.forEach(email => {
        const sender = email.sender;
        const subject = email.subject; 
        const horario = email.timestamp;
        const recipients = email.recipients;

        const elementMail = document.createElement('div');
        elementMail.className = 'mail-item'
        elementMail.id = `mail-id-${email.id}`

        if (mailbox === 'sent') {
          elementMail.innerHTML = `<h5><strong>To: ${recipients}</strong></h5> <h5>${subject}</h5> <h6>${horario}</h6>`;
        } else {
          elementMail.innerHTML = `<h5><strong>${sender}</strong></h5> <h5>${subject}</h5> <h6>${horario}</h6>`;
        }

        // elementMail.addEventListener('click', function(email) {
        //     console.log('E-mail Clicked')
        //     // console.log(email.className)
        // });
        


        if (email.read) {
          elementMail.style.backgroundColor = '#c8c8c8'
        }

        divEmailsView.appendChild(elementMail);

        console.log(sender, subject, horario);
   
      });
      // Print emails
      console.log(emails);

      loadMailDiv();

      // ... do something else with emails ...
  });

};



// Event listener after DOM loaded
document.addEventListener('DOMContentLoaded', function() {

  composePost();
  // loadMailDiv();

});

function createMailView(email){
   
  document.querySelector('#email-view').style.display = 'block';
  document.querySelector('#emails-view').style.display = 'none';
  document.querySelector('#compose-view').style.display = 'none';

  const mailViewContainer = document.querySelector('#email-view')
  mailViewContainer.innerHTML = ''

  const sender = email.sender;
  const recipients = email.recipients;
  const horario = email.timestamp;
  const subject = email.subject;
  const body = email.body;
  const archived = email.archived;

  const mailViewDiv = document.createElement('div');
  mailViewDiv.className = 'mail-view'

  // const archiveButton = ''
  const archiveButton = document.createElement('button');
  archiveButton.className = "btn btn-sm btn-outline-primary";
  archiveButton.id = "archive-btn";
  archiveButton.textContent = 'Archive';
  archiveButton.style.display = 'none';

  archiveButton.addEventListener('click', () => {
    fetch(`/emails/${email.id}`, {
      method: 'PUT',
      body: JSON.stringify({
          archived: true
      })
    })
    .then(archiveButton.style.display = 'none')
    .then(unarchiveButton.style.display = 'block')
    .then(fetch(`/emails/inbox`).then(load_mailbox('inbox')));

    // load_mailbox('inbox')
  });

  mailViewContainer.appendChild(archiveButton);  

  const unarchiveButton = document.createElement('button');
  unarchiveButton.className = "btn btn-sm btn-outline-primary";
  unarchiveButton.id = "unarchive-btn";
  unarchiveButton.textContent = 'Unarchive';
  unarchiveButton.style.display = 'none';

  unarchiveButton.addEventListener('click', () => {
    fetch(`/emails/${email.id}`, {
      method: 'PUT',
      body: JSON.stringify({
          archived: false
      })
    })
    .then(unarchiveButton.style.display = 'none')
    .then(archiveButton.style.display = 'block')
    .then(fetch(`/emails/inbox`).then(load_mailbox('inbox')));
    // load_mailbox('inbox');
  });

  mailViewContainer.appendChild(unarchiveButton);  

  if (sender === currentUserEmail) {

    console.log('sender = current')

  } else if (archived) {
    unarchiveButton.style.display = 'block';
  
  } else {
    archiveButton.style.display = 'block'
  }

  mailViewDiv.innerHTML = `
    <br/>
    <h5><strong>From:</strong> ${sender}</h5>   
    <h5><strong>To:</strong> ${recipients}</h5>   
    <h5><strong>Subject:</strong> ${subject}</h5>   
    <h5><strong>Timestamp:</strong> ${horario}</h5>   
    <button class="btn btn-sm btn-outline-primary" id="reply">Reply</button>
    
    <hr>
    
  `;
  //<p>${body}</p>

  body.split('\n').forEach(linha => {
    let para = document.createElement('p');
    para.textContent = linha;
    mailViewDiv.appendChild(para);

  })
  
  mailViewContainer.appendChild(mailViewDiv);  

  const btnReply = document.querySelector('#reply');
  btnReply.addEventListener('click', () => {
    composeReply(email);
  })

  // const archivedBtn = document.querySelector('#archive-btn')
  // archivedBtn.addEventListener('click', () => {
  //   fetch(`/emails/${id_mail}`, {
  //       method: 'PUT',
  //       body: JSON.stringify({
  //           archived: true
  //       })
  //     });
  // })

  // const unarchivedBtn = document.querySelector('#unarchive-btn')
  // unarchivedBtn.addEventListener('click', () => {
  //   fetch(`/emails/${id_mail}`, {
  //       method: 'PUT',
  //       body: JSON.stringify({
  //           archived: false
  //       })
  //     });
  // })

};

function composeReply(email) {
  compose_email()

  const recipients = email.sender;
  const horario = email.timestamp;
  const subject = email.subject;
  const body = email.body;

  document.querySelector('#compose-recipients').value = recipients

  // TODO: If the subject line already begins with Re: , no need to add it again.
  if (subject.includes('Re:')) {
    document.querySelector('#compose-subject').value = `${subject}`
  } else {
    document.querySelector('#compose-subject').value = `Re: ${subject}`
  };
  
  document.querySelector('#compose-body').value = `_____________________________________________________________________\nOn ${horario} ${recipients} wrote: \n${body}`;

}

function loadMailDiv() {
  divMails = document.querySelectorAll('.mail-item')

  divMails.forEach(divmail => {
    divmail.addEventListener('click', () => {
      const id_mail = divmail.id.split('-')[2]
      
      fetch(`/emails/${id_mail}`)
      .then(response => response.json())
      .then(email => {
          console.log(email);
          createMailView(email);
      });

      fetch(`/emails/${id_mail}`, {
        method: 'PUT',
        body: JSON.stringify({
            read: true
        })
      });


    });
  });
  
};


function composePost() {

  formDOM = document.querySelector('#compose-form');
  formDOM.addEventListener("submit", (event) => { 
    // event.preventDefault();

    const recipient = document.querySelector('#compose-recipients').value;
    const subject = document.querySelector('#compose-subject').value;
    const body = document.querySelector('#compose-body').value;

    fetch('/emails', {
        method: 'POST',
        body: JSON.stringify({
            recipients: recipient,//'baz@example.com',
            subject: subject, //'Meeting time',
            body: body, //'How about we meet tomorrow at 3pm?'
        })
      })
      .then(response => response.json())
      .then(result => {
          // Print result
          console.log(result);
      });

    console.log(recipient, subject, body);
  });

};