exports.emailTemplate = (email, body) => {
  let url = `https://vaccinenotifier.vercel.app/opt-out?email=${email}`

  const template = `
    <div>
      <p>
        I hope you are doing well, following slots are available for covid-19 vaccine.
        Please login to cowin portal and book your appointment as soon as possible.
      </p>
      <br>
      <div>
        ${[...body].join('')}
      </div>
      <p>If you want to unsubscribe from this email, please click on link below.</p>
      <a href=${url}>Unsubscribe</a>
      <br>
      <br>
      <p>Stay safe!!</p>
    </div>
  `;
  return template;
};
