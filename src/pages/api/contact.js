import { Resend } from 'resend';
import { CONTACT_TO_EMAIL, RESEND_API_KEY } from 'astro:env/server';

export const prerender = false;

const getTextField = (formData, name) => {
	const value = formData.get(name);
	return typeof value === 'string' ? value.trim() : '';
};

const htmlEntities = {
	'&': '&amp;',
	'<': '&lt;',
	'>': '&gt;',
	'"': '&quot;',
	"'": '&#39;'
};

const escapeHtml = (value) =>
	value.replace(/[&<>"']/g, (character) => htmlEntities[character]);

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

	const safeName = escapeHtml(name);
	const safeEmail = escapeHtml(email);
	const safeSubject = escapeHtml(subject || 'No subject');
	const safeMessage = escapeHtml(message).replace(/\r\n|\r|\n/g, '<br>');
	const text = [
		'New message from the Southern Iloilo guide',
		`Name: ${name}`,
		`Email: ${email}`,
		...(subject ? [`Subject: ${subject}`] : []),
		'',
		message
	].join('\n');
	const html = `<!doctype html>
<html lang="en">
	<body style="margin:0;padding:0;background-color:#f4efe6;color:#2a221b;font-family:Arial,Helvetica,sans-serif;">
		<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;background-color:#f4efe6;">
			<tr>
				<td align="center" style="padding:32px 16px;">
					<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;max-width:640px;border-collapse:collapse;background-color:#ffffff;">
						<tr>
							<td style="padding:30px 32px;background-color:#362d25;color:#faf6f0;">
								<p style="margin:0 0 10px;color:#e0ccb0;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;">Southern Iloilo · Field Guide</p>
								<p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:27px;line-height:1.2;">A place woven <span style="color:#d7a674;">in time.</span></p>
							</td>
						</tr>
						<tr>
							<td style="height:5px;background-color:#9b2c2c;font-size:0;line-height:0;">&nbsp;</td>
						</tr>
						<tr>
							<td style="padding:32px;">
								<p style="margin:0 0 8px;color:#9b2c2c;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">New contact message</p>
								<h1 style="margin:0 0 24px;color:#2a221b;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:normal;line-height:1.3;">A visitor left a message</h1>
								<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin-bottom:24px;">
									<tr>
										<td style="width:110px;padding:10px 0;border-bottom:1px solid #e0ccb0;color:#6b6259;font-size:13px;font-weight:bold;">Name</td>
										<td style="padding:10px 0;border-bottom:1px solid #e0ccb0;color:#2a221b;font-size:14px;">${safeName}</td>
									</tr>
									<tr>
										<td style="width:110px;padding:10px 0;border-bottom:1px solid #e0ccb0;color:#6b6259;font-size:13px;font-weight:bold;">Email</td>
										<td style="padding:10px 0;border-bottom:1px solid #e0ccb0;color:#2a221b;font-size:14px;">${safeEmail}</td>
									</tr>
									<tr>
										<td style="width:110px;padding:10px 0;color:#6b6259;font-size:13px;font-weight:bold;">Subject</td>
										<td style="padding:10px 0;color:#2a221b;font-size:14px;">${safeSubject}</td>
									</tr>
								</table>
								<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;background-color:#faf6f0;">
									<tr>
										<td style="padding:20px 22px;border-left:4px solid #9b2c2c;">
											<p style="margin:0 0 10px;color:#6b6259;font-size:11px;font-weight:bold;letter-spacing:1.5px;text-transform:uppercase;">Message</p>
											<p style="margin:0;color:#2a221b;font-size:15px;line-height:1.7;word-break:break-word;">${safeMessage}</p>
										</td>
									</tr>
								</table>
							</td>
						</tr>
						<tr>
							<td style="padding:18px 32px;background-color:#f0e6d6;color:#4a3f35;font-size:10px;letter-spacing:1px;text-transform:uppercase;">HER-13 · Panay Island, Philippines</td>
						</tr>
					</table>
				</td>
			</tr>
		</table>
	</body>
</html>`;

	const resend = new Resend(RESEND_API_KEY);
	const { error } = await resend.emails.send({
		from: 'Southern Iloilo Guide <onboarding@resend.dev>',
		to: CONTACT_TO_EMAIL,
		replyTo: email,
		subject: subject
			? `New message from the Southern Iloilo guide: ${subject}`
			: 'New message from the Southern Iloilo guide',
		html,
		text
	});

	if (error) {
		console.error('Resend failed to send the contact message:', error);
		return redirect('/error', 303);
	}

	return redirect('/thanks', 303);
}
