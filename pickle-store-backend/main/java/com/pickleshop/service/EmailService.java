// ============================================================
// FILE: src/main/java/com/pickleshop/service/EmailService.java
// ADD THIS FILE to your existing backend project
// ============================================================
package com.pickleshop.service;

import com.pickleshop.entity.Order;
import com.pickleshop.entity.User;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
@Slf4j
public class EmailService {

    private final JavaMailSender mailSender;

    // ── WELCOME EMAIL ─────────────────────────────────────────
    @Async
    public void sendWelcomeEmail(User user) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setTo(user.getEmail());
            helper.setSubject("🥒 Welcome to Homemade Pickle Store, " + user.getName() + "!");
            helper.setFrom("noreply@pickleshop.com");
            helper.setText(buildWelcomeHtml(user.getName()), true);
            mailSender.send(msg);
            log.info("Welcome email sent to {}", user.getEmail());
        } catch (Exception e) {
            log.error("Failed to send welcome email to {}: {}", user.getEmail(), e.getMessage());
        }
    }

    // ── ORDER CONFIRMATION EMAIL ──────────────────────────────
    @Async
    public void sendOrderConfirmationEmail(Order order) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setTo(order.getUser().getEmail());
            helper.setSubject("✅ Order Confirmed — " + order.getOrderNumber());
            helper.setFrom("orders@pickleshop.com");
            helper.setText(buildOrderConfirmHtml(order), true);
            mailSender.send(msg);
            log.info("Order confirmation email sent for {}", order.getOrderNumber());
        } catch (Exception e) {
            log.error("Failed to send order email: {}", e.getMessage());
        }
    }

    // ── SHIPPING EMAIL ────────────────────────────────────────
    @Async
    public void sendShippingEmail(Order order) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setTo(order.getUser().getEmail());
            helper.setSubject("🚚 Your Order is Shipped — " + order.getOrderNumber());
            helper.setFrom("orders@pickleshop.com");
            helper.setText(buildShippingHtml(order), true);
            mailSender.send(msg);
            log.info("Shipping email sent for {}", order.getOrderNumber());
        } catch (Exception e) {
            log.error("Failed to send shipping email: {}", e.getMessage());
        }
    }

    // ── DELIVERED EMAIL ───────────────────────────────────────
    @Async
    public void sendDeliveredEmail(Order order) {
        try {
            MimeMessage msg = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(msg, true, "UTF-8");
            helper.setTo(order.getUser().getEmail());
            helper.setSubject("🎉 Order Delivered — We'd love your review!");
            helper.setFrom("orders@pickleshop.com");
            helper.setText(buildDeliveredHtml(order), true);
            mailSender.send(msg);
        } catch (Exception e) {
            log.error("Failed to send delivered email: {}", e.getMessage());
        }
    }

    // ── EMAIL TEMPLATES ───────────────────────────────────────
    private String buildWelcomeHtml(String name) {
        return """
            <!DOCTYPE html>
            <html>
            <head><meta charset="UTF-8"></head>
            <body style="margin:0;padding:0;background:#FFF8F0;font-family:Arial,sans-serif;">
              <div style="max-width:580px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;margin-top:20px;">
                <!-- Header -->
                <div style="background:#8B0000;padding:28px 32px;text-align:center;">
                  <h1 style="color:#FFC107;font-size:26px;margin:0;">🥒 Homemade Pickle Store</h1>
                  <p style="color:rgba(255,255,255,.7);margin:6px 0 0;font-size:13px;">Taste of Grandma's Kitchen</p>
                </div>
                <!-- Body -->
                <div style="padding:32px;">
                  <h2 style="color:#1A0A00;margin-bottom:12px;">Welcome, %s! 🎉</h2>
                  <p style="color:#7A4A2A;line-height:1.7;">
                    Thank you for joining our family of pickle lovers! 
                    We make every jar with the same love and care our grandmothers did — 
                    authentic Tamil Nadu recipes, no preservatives, ever.
                  </p>
                  <div style="background:#FFF3E0;border-radius:8px;padding:18px;margin:20px 0;text-align:center;">
                    <p style="margin:0 0 8px;font-weight:700;color:#1A0A00;">Your First Order Gift 🎁</p>
                    <div style="background:#8B0000;color:#FFC107;font-size:22px;font-weight:700;letter-spacing:4px;padding:10px 24px;border-radius:8px;display:inline-block;">PICKLE20</div>
                    <p style="margin:8px 0 0;font-size:12px;color:#7A4A2A;">20%% off on orders above ₹299</p>
                  </div>
                  <div style="text-align:center;margin-top:24px;">
                    <a href="https://pickleshop.vercel.app/products" 
                       style="background:#E65C00;color:#fff;padding:13px 32px;border-radius:8px;text-decoration:none;font-weight:700;display:inline-block;">
                      Shop Now →
                    </a>
                  </div>
                </div>
                <!-- Footer -->
                <div style="background:#1A0A00;padding:18px 32px;text-align:center;">
                  <p style="color:rgba(255,255,255,.4);font-size:11px;margin:0;">
                    © 2025 Homemade Pickle Store · Made with ❤️ in Tamil Nadu
                  </p>
                </div>
              </div>
            </body>
            </html>
            """.formatted(name);
    }

    private String buildOrderConfirmHtml(Order order) {
        String itemsHtml = order.getOrderItems().stream()
            .map(item -> """
                <tr>
                  <td style="padding:10px;border-bottom:1px solid #f0e4d8;">%s</td>
                  <td style="padding:10px;border-bottom:1px solid #f0e4d8;text-align:center;">%d</td>
                  <td style="padding:10px;border-bottom:1px solid #f0e4d8;text-align:right;font-weight:700;">₹%s</td>
                </tr>
                """.formatted(item.getProduct().getName(), item.getQuantity(), item.getTotalPrice()))
            .reduce("", String::concat);

        return """
            <!DOCTYPE html><html><head><meta charset="UTF-8"></head>
            <body style="margin:0;padding:0;background:#FFF8F0;font-family:Arial,sans-serif;">
              <div style="max-width:580px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;">
                <div style="background:#8B0000;padding:24px 32px;">
                  <h1 style="color:#FFC107;font-size:22px;margin:0;">✅ Order Confirmed!</h1>
                  <p style="color:rgba(255,255,255,.7);margin:4px 0 0;font-size:13px;">Order ID: %s</p>
                </div>
                <div style="padding:28px 32px;">
                  <p style="color:#7A4A2A;">Hi %s, your order has been confirmed and is being prepared with love! 🥒</p>
                  <table width="100%%" style="border-collapse:collapse;margin:20px 0;background:#FFF8F0;border-radius:8px;overflow:hidden;">
                    <thead><tr style="background:#FFF3E0;">
                      <th style="padding:10px;text-align:left;font-size:12px;color:#7A4A2A;text-transform:uppercase;">Product</th>
                      <th style="padding:10px;text-align:center;font-size:12px;color:#7A4A2A;">Qty</th>
                      <th style="padding:10px;text-align:right;font-size:12px;color:#7A4A2A;">Total</th>
                    </tr></thead>
                    <tbody>%s</tbody>
                  </table>
                  <div style="text-align:right;padding:12px;background:#FFF3E0;border-radius:8px;">
                    <strong style="font-size:16px;color:#8B0000;">Total Paid: ₹%s</strong>
                  </div>
                  <div style="margin-top:20px;padding:16px;background:#e8f5e9;border-radius:8px;border-left:4px solid #2E7D32;">
                    <p style="margin:0;font-size:13px;color:#2E7D32;font-weight:700;">🚚 Expected Delivery: 3–5 business days</p>
                    <p style="margin:4px 0 0;font-size:12px;color:#7A4A2A;">%s</p>
                  </div>
                </div>
                <div style="background:#1A0A00;padding:16px 32px;text-align:center;">
                  <p style="color:rgba(255,255,255,.4);font-size:11px;margin:0;">© 2025 Homemade Pickle Store · Made with ❤️ in Tamil Nadu</p>
                </div>
              </div>
            </body></html>
            """.formatted(order.getOrderNumber(), order.getUser().getName(),
                         itemsHtml, order.getFinalAmount(), order.getDeliveryAddress());
    }

    private String buildShippingHtml(Order order) {
        return """
            <!DOCTYPE html><html><head><meta charset="UTF-8"></head>
            <body style="margin:0;padding:0;background:#FFF8F0;font-family:Arial,sans-serif;">
              <div style="max-width:580px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;">
                <div style="background:#E65C00;padding:24px 32px;">
                  <h1 style="color:#fff;font-size:22px;margin:0;">🚚 Your Order is on the Way!</h1>
                  <p style="color:rgba(255,255,255,.8);margin:4px 0 0;">%s</p>
                </div>
                <div style="padding:28px 32px;">
                  <p style="color:#7A4A2A;line-height:1.7;">Hi %s! Your pickles are on their way to you. 
                  We packed each jar with extra care to make sure they arrive perfectly!</p>
                  <div style="display:flex;gap:12px;margin:24px 0;text-align:center;">
                    <div style="flex:1;padding:16px;background:#FFF3E0;border-radius:8px;">
                      <div style="font-size:24px;margin-bottom:6px;">✅</div>
                      <div style="font-size:11px;font-weight:700;color:#8B0000;">Confirmed</div>
                    </div>
                    <div style="flex:1;padding:16px;background:#FFF3E0;border-radius:8px;">
                      <div style="font-size:24px;margin-bottom:6px;">📦</div>
                      <div style="font-size:11px;font-weight:700;color:#8B0000;">Packed</div>
                    </div>
                    <div style="flex:1;padding:16px;background:#E65C00;border-radius:8px;">
                      <div style="font-size:24px;margin-bottom:6px;">🚚</div>
                      <div style="font-size:11px;font-weight:700;color:#fff;">Shipped ✓</div>
                    </div>
                    <div style="flex:1;padding:16px;background:#FFF3E0;border-radius:8px;">
                      <div style="font-size:24px;margin-bottom:6px;">🏠</div>
                      <div style="font-size:11px;font-weight:700;color:#7A4A2A;">Delivered</div>
                    </div>
                  </div>
                  <p style="font-size:13px;color:#7A4A2A;text-align:center;">Expected delivery: <strong>2–3 more business days</strong></p>
                </div>
                <div style="background:#1A0A00;padding:16px 32px;text-align:center;">
                  <p style="color:rgba(255,255,255,.4);font-size:11px;margin:0;">© 2025 Homemade Pickle Store</p>
                </div>
              </div>
            </body></html>
            """.formatted(order.getOrderNumber(), order.getUser().getName());
    }

    private String buildDeliveredHtml(Order order) {
        return """
            <!DOCTYPE html><html><head><meta charset="UTF-8"></head>
            <body style="margin:0;padding:0;background:#FFF8F0;font-family:Arial,sans-serif;">
              <div style="max-width:580px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;">
                <div style="background:#2E7D32;padding:24px 32px;text-align:center;">
                  <h1 style="color:#fff;font-size:22px;margin:0;">🎉 Delivered! Hope you love it!</h1>
                </div>
                <div style="padding:28px 32px;text-align:center;">
                  <p style="color:#7A4A2A;line-height:1.7;">Hi %s! Your order <strong>%s</strong> has been delivered. 
                  We hope the pickles brought back wonderful memories of home-cooked food!</p>
                  <div style="margin:24px 0;">
                    <p style="font-weight:700;color:#1A0A00;margin-bottom:12px;">How was your experience? ⭐</p>
                    <a href="https://pickleshop.vercel.app/dashboard" 
                       style="background:#8B0000;color:#FFC107;padding:12px 28px;border-radius:8px;text-decoration:none;font-weight:700;display:inline-block;">
                      Write a Review
                    </a>
                  </div>
                  <div style="background:#FFF3E0;border-radius:8px;padding:16px;">
                    <p style="margin:0;font-size:13px;color:#7A4A2A;">Love our pickles? Share with friends and family! 
                    Use code <strong style="color:#8B0000;">SHARE10</strong> to give them 10%% off their first order.</p>
                  </div>
                </div>
                <div style="background:#1A0A00;padding:16px 32px;text-align:center;">
                  <p style="color:rgba(255,255,255,.4);font-size:11px;margin:0;">© 2025 Homemade Pickle Store · Made with ❤️ in Tamil Nadu</p>
                </div>
              </div>
            </body></html>
            """.formatted(order.getUser().getName(), order.getOrderNumber());
    }
}
