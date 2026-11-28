import logging

from markupsafe import Markup

from odoo import _, api, fields, models

_logger = logging.getLogger(__name__)
CONTACT = "dishaindians@gmail.com"


class DishaSiteEventRegistration(models.Model):
    _inherit = "disha.site.event.registration"

    confirmed_on = fields.Datetime("Confirmation emailed", readonly=True, copy=False)

    @api.model_create_multi
    def create(self, vals_list):
        recs = super().create(vals_list)
        if not self.env.context.get("no_registration_email"):
            recs._send_confirmation()
        return recs

    def _confirmation_body(self):
        self.ensure_one()
        ev = self.event_id
        icp = self.env["ir.config_parameter"].sudo()
        contact = icp.get_param("disha_event_notify.contact") or CONTACT
        site = (icp.get_param("disha_event_notify.site_url") or "").strip().rstrip("/")
        when = fields.Date.to_string(ev.event_date)
        if ev.end_date and ev.end_date != ev.event_date:
            when += " to " + fields.Date.to_string(ev.end_date)
        rows = [(_("Registration no."), self.reference), (_("Event"), ev.name), (_("Date"), when),
                (_("Time"), ev.time_text), (_("Place"), ev.location)]
        table = Markup("").join(
            Markup("<tr><td style='padding:2px 14px 2px 0;color:#555'><b>%s</b></td><td>%s</td></tr>") % (k, v)
            for k, v in rows if v)
        link = Markup("<p><a href='%s/events/%s'>Event details</a></p>") % (site, ev.id) if site.startswith("http") else Markup("")
        return Markup(
            "<div style='font-family:Arial,sans-serif;font-size:15px;color:#222;max-width:560px'>"
            "<p>Dear %s,</p><p>Thank you for registering. Your registration is confirmed.</p>"
            "<table>%s</table>%s"
            "<p>Please keep your registration number handy on the day. Questions? Write to %s.</p>"
            "<p style='color:#777;font-size:12px;margin-top:24px'>DISHA - Dedicated team for Indo Saudi Holistic Alignment</p></div>"
        ) % (self.name, table, link, contact)

    def _send_confirmation(self):
        """Best effort: a mail problem must never block or undo the registration."""
        for rec in self:
            try:
                with self.env.cr.savepoint():
                    self.env["mail.mail"].sudo().create({
                        "subject": _("Registration confirmed: %s", rec.event_id.name),
                        "body_html": rec._confirmation_body(),
                        "email_to": rec.email, "auto_delete": True,
                    }).send(raise_exception=False)
                    rec.sudo().confirmed_on = fields.Datetime.now()
            except Exception:
                _logger.warning("Registration confirmation email failed for %s", rec.reference, exc_info=True)
