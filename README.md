# Autobott | AI automation and web development

Autobott is a studio website for businesses exploring AI automation, integrations and web development. Visitors can compare eight services, meet the team and prepare a project enquiry.

[![Visit the website](https://img.shields.io/badge/Visit_the_website-26354F?style=for-the-badge&logo=vercel&logoColor=white)](https://autobott-website.vercel.app/)
[![Alternate deployment](https://img.shields.io/badge/Alternate_deployment-57418B?style=for-the-badge&logo=netlify&logoColor=white)](https://autobott-website.netlify.app)

[![Autobott homepage with service navigation and project enquiry](https://github.com/user-attachments/assets/6e0f2455-1cf5-4347-8422-c44c0957e7f1)](https://autobott-website.vercel.app/)

## The problem

A business may know that staff copy enquiries between several tools without knowing which service to request. The site gives visitors a way to describe the work they want to change and compare possible approaches before contacting the team.

## How it works

### 1. Choose a service

Start with the [service directory](./services.html). For example, routing incoming leads to the right person is a workflow question. Connecting the form to a CRM is an integration question. A project can involve both.

![Service directory](./docs/readme/service-directory.png)

### 2. Prepare an enquiry

Open [Contact](./contact.html) and describe the current process, the tools involved and the outcome you want. The form prepares a message for WhatsApp or email. The visitor reviews and sends it in their own app.

![Contact and enquiry form](./docs/readme/contact-and-enquiry-form.png)

## Languages and tools

| Tool | Role |
| --- | --- |
| HTML | Defines the home, service, team and contact pages. |
| CSS | Controls page layout, typography and responsive styling. |
| JavaScript | Handles interactions and prepares the enquiry message. |
| Python | Provides a local static server for previewing the site. |

## Project structure

```text
autobott-website/
â”œâ”€â”€ index.html         Studio homepage
â”œâ”€â”€ services.html      Directory of eight services
â”œâ”€â”€ about.html         Team and background
â”œâ”€â”€ contact.html       Enquiry form
â”œâ”€â”€ contact.js         Message formatting and handoff
â””â”€â”€ assets/            Brand artwork and team photos
```

## Run locally

Install Python 3. Serve the site from the repository root and visit [localhost:8000](http://localhost:8000).

```bash
git clone https://github.com/venkatasumanth987-ui/autobott-website.git
cd autobott-website
python -m http.server 8000 --bind 127.0.0.1
```

## Notes and resources

Check the navigation on a narrow screen and open a service page directly to verify its links. To test the [contact script](./contact.js), use sample text and stop at the draft. Opening the draft does not confirm delivery.

Developed by Autobott. The Vercel and Netlify buttons above point to the two deployments.

## About the author

**[B Venkata Sumanth](https://github.com/venkatasumanth987-ui)**

I work on data analytics, machine learning and web applications. I enjoy turning a practical question into a project that others can run, explore and learn from.
