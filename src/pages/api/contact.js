import { Resend } from 'resend';
import { CONTACT_TO_EMAIL, RESEND_API_KEY } from 'astro:env/server';

export const prerender = false;

const getTextField = (formData, name) => {
	const value = formData.get(name);
	return typeof value === 'string' ? value.trim() : '';
};

export async function POST({ request, redirect }) {
	const formData = await request.formData();

	if (getTextField(formData, 'website')) {
		return redirect('/thanks', 303);
	}

	const name = getTextField(formData, 'name');
	const email = getTextField(formData, 'email');
	const subject = getTextField(formData, 'subject').replace(/\s+/g, ' ');
	const message = getTextField(formData, 'message');
	const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

	if (
		!name ||
		name.length > 100 ||
		!emailLooksValid ||
		email.length > 254 ||
		subject.length > 150 ||
		!message ||
		message.length > 2000
	) {
		return redirect('/error', 303);
	}

	if (!RESEND_API_KEY || !CONTACT_TO_EMAIL) {
		console.error('Missing RESEND_API_KEY or CONTACT_TO_EMAIL');
		return redirect('/error', 303);
	}

	const resend = new Resend(RESEND_API_KEY);
	const { error } = await resend.emails.send({
		from: 'Southern Iloilo Guide <onboarding@resend.dev>',
		to: CONTACT_TO_EMAIL,
		replyTo: email,
		subject: subject
			? `New message from the Southern Iloilo guide: ${subject}`
			: 'New message from the Southern Iloilo guide',
		text: `Name: ${name}\nEmail: ${email}\n${subject ? `Subject: ${subject}\n` : ''}\n${message}`
	});

	if (error) {
		console.error('Resend failed to send the contact message:', error);
		return redirect('/error', 303);
	}

	return redirect('/thanks', 303);
}
