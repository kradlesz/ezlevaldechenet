export function getCMainRenderBSource(): string {
  return `
        // ===== POLE 4: SPE. SIN mods 12..14 =====
        } else if (mod == 12) { // Chaine Info & Ondes FM
          if (tab == 0) {
            if (full) {
              const char *ib[3] = {"ACQUERIR", "TRAITER", "COMMUNIQ."};
              for (int b = 0; b < 3; b++) {
                int16_t bx = (int16_t)(8 + b * 104);
                fill_rect(bx, 44, 94, 22, C_BG); draw_str(ib[b], (int16_t)(bx + 12), 48, false, C_BLUE, C_BG);
                if (b < 2) fill_rect((int16_t)(bx + 94), 54, 10, 2, C_BLUE);
              }
              draw_fm_waves(8, 72);
              draw_str("Modulant(info)->Porteur->Module FM", 10, 192, false, C_DARK, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              draw_str("fp=", 10, 60, false, C_DARK, C_WHITE); draw_frac(34, 67, "f1+f2", "2", C_BLUE, C_WHITE);
              draw_str("df=", 110, 60, false, C_DARK, C_WHITE); draw_frac(134, 67, "f1-f2", "2", C_RED, C_WHITE);
              draw_str("m =", 204, 60, false, C_DARK, C_WHITE); draw_frac(228, 67, "df", "fm", C_DARK, C_WHITE);
              draw_str("lambda =", 10, 114, false, C_DARK, C_WHITE); draw_frac(80, 121, "c", "f", C_BLUE, C_WHITE);
              draw_str("Onde EM: c = 300 000 km/s", 10, 162, false, C_MUTED, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 3; i++) draw_calc_row(fm, i, (int16_t)(52 + i * 26), 22, i == (scroll % 3));
              double fp = (fm[0].val + fm[1].val) / 2.0, df = fabs(fm[0].val - fm[1].val) / 2.0;
              double m = (fm[2].val > 0) ? df / fm[2].val : 0;
              fill_rect(8, 152, 304, 56, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "fp="); p = fmt_float(out1, p, sizeof(out1), fp, 0);
              p = str_append(out1, p, sizeof(out1), "Hz df="); p = fmt_float(out1, p, sizeof(out1), df, 0);
              p = str_append(out1, p, sizeof(out1), " m="); fmt_float(out1, p, sizeof(out1), m, 2);
              p = str_append(out2, 0, sizeof(out2), "L1="); p = fmt_float(out2, p, sizeof(out2), (fm[0].val>0)?3e5/fm[0].val:0, 1);
              p = str_append(out2, p, sizeof(out2), "km L2="); p = fmt_float(out2, p, sizeof(out2), (fm[1].val>0)?3e5/fm[1].val:0, 1); str_append(out2, p, sizeof(out2), "km");
              draw_str(out1, 12, 162, false, C_AMBER, C_DARK); draw_str(out2, 12, 184, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 3, ni = scroll % 3;
              if (oi != ni) { draw_calc_row(fm, oi, (int16_t)(52 + oi * 26), 22, false); draw_calc_row(fm, ni, (int16_t)(52 + ni * 26), 22, true); }
            }
          }
        } else if (mod == 13) { // Codage, CAN & Shannon
          if (tab == 0) {
            if (full) {
              draw_str("1 octet = 8 bits (0..255 / FF)", 10, 52, false, C_BLUE, C_WHITE);
              draw_str("Quantum CAN: q =", 10, 86, false, C_BLACK, C_WHITE); draw_frac(132, 93, "Umax", "2^n", C_BLUE, C_WHITE);
              draw_str("Shannon: fe >= 2 . fmax", 10, 128, false, C_RED, C_WHITE);
              draw_str("t = Taille(bits) / Debit(b/s)", 10, 160, false, C_DARK, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              draw_can_stair(8, 46);
              draw_str("Erreur max quantification: +- q/2", 10, 168, false, C_RED, C_WHITE);
              draw_str("N = arrondi(Umes / q) en binaire", 10, 192, false, C_DARK, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(can_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double lv = pow(2.0, can_f[1].val), q = (lv > 0) ? can_f[0].val / lv : 0;
              int32_t code = (q > 0) ? (int32_t)(can_f[2].val / q + 0.5) : 0;
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "q="); p = fmt_float(out1, p, sizeof(out1), q*1000.0, 2);
              p = str_append(out1, p, sizeof(out1), "mV ("); p = fmt_int(out1, p, sizeof(out1), (int32_t)lv); str_append(out1, p, sizeof(out1), " niv)");
              p = str_append(out2, 0, sizeof(out2), "Code="); p = fmt_int(out2, p, sizeof(out2), code);
              p = str_append(out2, p, sizeof(out2), " (0x"); p = fmt_hex2(out2, p, sizeof(out2), (uint8_t)(code & 0xFF));
              p = str_append(out2, p, sizeof(out2), ") fe>="); p = fmt_float(out2, p, sizeof(out2), 2.0*can_f[3].val, 0); str_append(out2, p, sizeof(out2), "Hz");
              draw_str(out1, 12, 168, false, C_AMBER, C_DARK); draw_str(out2, 12, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(can_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(can_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        } else if (mod == 14) { // IPv4 (ET), Binaire & Bus
          if (tab == 0) {
            if (full) {
              draw_str("Logique: ET(a.b) OU(a+b) NON XOR", 10, 48, false, C_BLUE, C_WHITE);
              draw_str("De Morgan: !(a.b) = !a + !b", 10, 72, false, C_DARK, C_WHITE);
              draw_str("I2C: 2 fils SDA/SCL (adresses)", 10, 102, false, C_BLUE, C_WHITE);
              draw_str("SPI: 4 fils MISO/MOSI/SCK/CS", 10, 126, false, C_DARK, C_WHITE);
              draw_str("UART: TX/RX | PWM: Umoy=alpha.U", 10, 150, false, C_RED, C_WHITE);
              draw_str("Onglet -> IPv4 ET ou Bin/Hex", 10, 184, false, C_INDIGO, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              for (int i = 0; i < 5; i++) draw_calc_row(ip_f, i, (int16_t)(44 + i * 20), 18, i == (scroll % 5));
              uint8_t o1 = (uint8_t)((int)ip_f[0].val & 0xFF), o2 = (uint8_t)((int)ip_f[1].val & 0xFF);
              uint8_t o3 = (uint8_t)((int)ip_f[2].val & 0xFF), o4 = (uint8_t)((int)ip_f[3].val & 0xFF);
              int cidr = (int)round(ip_f[4].val); if (cidr < 1) cidr = 1; if (cidr > 30) cidr = 30;
              uint32_t ip = ((uint32_t)o1 << 24) | ((uint32_t)o2 << 16) | ((uint32_t)o3 << 8) | o4;
              uint32_t mask = 0xFFFFFFFFu << (32 - cidr);
              uint32_t net = ip & mask;
              uint32_t hosts = (1u << (32 - cidr)) - 2u;
              fill_rect(8, 148, 304, 70, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Net:");
              p = fmt_ipv4(out1, p, sizeof(out1), (uint8_t)(net>>24), (uint8_t)(net>>16), (uint8_t)(net>>8), (uint8_t)net);
              p = str_append(out1, p, sizeof(out1), "/"); p = fmt_int(out1, p, sizeof(out1), cidr);
              p = str_append(out1, p, sizeof(out1), " H="); fmt_int(out1, p, sizeof(out1), (int32_t)hosts);
              draw_str(out1, 10, 152, false, C_AMBER, C_DARK);

              p = str_append(out2, 0, sizeof(out2), "IP :");
              p = fmt_bin8(out2, p, sizeof(out2), o1); p = str_append(out2, p, sizeof(out2), ".");
              p = fmt_bin8(out2, p, sizeof(out2), o2); p = str_append(out2, p, sizeof(out2), ".");
              p = fmt_bin8(out2, p, sizeof(out2), o3); p = str_append(out2, p, sizeof(out2), ".");
              fmt_bin8(out2, p, sizeof(out2), o4);
              draw_str(out2, 10, 174, false, C_WHITE, C_DARK);

              p = str_append(out1, 0, sizeof(out1), "ET :");
              p = fmt_bin8(out1, p, sizeof(out1), (uint8_t)(net>>24)); p = str_append(out1, p, sizeof(out1), ".");
              p = fmt_bin8(out1, p, sizeof(out1), (uint8_t)(net>>16)); p = str_append(out1, p, sizeof(out1), ".");
              p = fmt_bin8(out1, p, sizeof(out1), (uint8_t)(net>>8)); p = str_append(out1, p, sizeof(out1), ".");
              fmt_bin8(out1, p, sizeof(out1), (uint8_t)net);
              draw_str(out1, 10, 195, false, C_SEL, C_DARK);
            } else {
              int oi = prev_scroll % 5, ni = scroll % 5;
              if (oi != ni) { draw_calc_row(ip_f, oi, (int16_t)(44 + oi * 20), 18, false); draw_calc_row(ip_f, ni, (int16_t)(44 + ni * 20), 18, true); }
            }
          } else {
            if (full) {
              for (int i = 0; i < 2; i++) draw_calc_row(bin_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 2));
              uint8_t va = (uint8_t)((int)bin_f[0].val & 0xFF), vb = (uint8_t)((int)bin_f[1].val & 0xFF);
              fill_rect(8, 102, 304, 114, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "A: "); p = fmt_bin8(out1, p, sizeof(out1), va);
              p = str_append(out1, p, sizeof(out1), " 0x"); p = fmt_hex2(out1, p, sizeof(out1), va);
              p = str_append(out1, p, sizeof(out1), " ("); p = fmt_int(out1, p, sizeof(out1), va); str_append(out1, p, sizeof(out1), ")");
              draw_str(out1, 12, 108, false, C_WHITE, C_DARK);

              p = str_append(out2, 0, sizeof(out2), "B: "); p = fmt_bin8(out2, p, sizeof(out2), vb);
              p = str_append(out2, p, sizeof(out2), " 0x"); p = fmt_hex2(out2, p, sizeof(out2), vb);
              p = str_append(out2, p, sizeof(out2), " ("); p = fmt_int(out2, p, sizeof(out2), vb); str_append(out2, p, sizeof(out2), ")");
              draw_str(out2, 12, 130, false, C_WHITE, C_DARK);

              uint8_t vand = va & vb, vor = va | vb, vxor = va ^ vb;
              p = str_append(out1, 0, sizeof(out1), "ET : "); p = fmt_bin8(out1, p, sizeof(out1), vand);
              p = str_append(out1, p, sizeof(out1), " ("); p = fmt_int(out1, p, sizeof(out1), vand); str_append(out1, p, sizeof(out1), ")");
              draw_str(out1, 12, 154, false, C_AMBER, C_DARK);

              p = str_append(out2, 0, sizeof(out2), "OU : "); p = fmt_bin8(out2, p, sizeof(out2), vor);
              p = str_append(out2, p, sizeof(out2), " ("); p = fmt_int(out2, p, sizeof(out2), vor); str_append(out2, p, sizeof(out2), ")");
              draw_str(out2, 12, 174, false, C_SEL, C_DARK);

              p = str_append(out1, 0, sizeof(out1), "XOR: "); p = fmt_bin8(out1, p, sizeof(out1), vxor);
              p = str_append(out1, p, sizeof(out1), " ("); p = fmt_int(out1, p, sizeof(out1), vxor); str_append(out1, p, sizeof(out1), ")");
              draw_str(out1, 12, 194, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 2, ni = scroll % 2;
              if (oi != ni) { draw_calc_row(bin_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(bin_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }

        // ===== POLE 5: SPE. AC & EE mods 15..18 =====
        } else if (mod == 15) { // Thermique Paroi
          if (tab == 0) {
            if (full) {
              draw_therm_profile(8, 44);
              draw_str("Rth=e(m)/lam | Rtot=0.13+Rth+0.04", 10, 120, false, C_BLUE, C_WHITE);
              draw_str("U = 1 / Rtot  |  Phi = U . S . dT", 10, 150, false, C_RED, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              draw_str("Laine verre/roche: lam = 0.035 W/mK", 10, 52, false, C_BLUE, C_WHITE);
              draw_str("Polyurethane PUR : lam = 0.025 W/mK", 10, 82, false, C_DARK, C_WHITE);
              draw_str("Bois / Chene     : lam = 0.130 W/mK", 10, 112, false, C_DARK, C_WHITE);
              draw_str("Beton arme       : lam = 1.750 W/mK", 10, 142, false, C_RED, C_WHITE);
              draw_str("Rsi=0.13 | Rse=0.04 (m2.K/W)", 10, 174, false, C_MUTED, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(therm_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double rth = (therm_f[1].val > 0) ? (therm_f[0].val / 100.0) / therm_f[1].val : 0;
              double rtot = 0.13 + rth + 0.04, U = (rtot > 0) ? 1.0 / rtot : 0, phi = U * therm_f[2].val * therm_f[3].val;
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Rth="); p = fmt_float(out1, p, sizeof(out1), rth, 2);
              p = str_append(out1, p, sizeof(out1), " Rtot="); fmt_float(out1, p, sizeof(out1), rtot, 2);
              p = str_append(out2, 0, sizeof(out2), "U="); p = fmt_float(out2, p, sizeof(out2), U, 3);
              p = str_append(out2, p, sizeof(out2), " Phi="); p = fmt_float(out2, p, sizeof(out2), phi, 1); str_append(out2, p, sizeof(out2), "W");
              draw_str(out1, 12, 168, false, C_AMBER, C_DARK); draw_str(out2, 12, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(therm_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(therm_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        } else if (mod == 16) { // Poutres, Acoustique & RE2020
          if (full) {
            if (tab == 0) {
              draw_str("Charges G (perm.) + Q (expl.)", 10, 54, false, C_GREEN, C_WHITE);
              draw_str("Cas 1: RA=qL/2 | M0=qL^2/8", 10, 84, false, C_BLACK, C_WHITE);
              draw_str("Fleche f = 5qL^4 / (384.E.I)", 10, 114, false, C_DARK, C_WHITE);
              draw_str("Acier 210 | Beton 50 | Bois 12 GPa", 10, 144, false, C_BLUE, C_WHITE);
            } else if (tab == 1) {
              draw_str("Acoust: L=10.log10(I/I0) (dB)", 10, 56, false, C_BLACK, C_WHITE);
              draw_str("+3 dB = x2 puiss. | -6 dB = dist x2", 10, 88, false, C_DARK, C_WHITE);
              draw_str("Eclairement: E = Flux(lm) / S(m2)", 10, 122, false, C_BLUE, C_WHITE);
              draw_str("1 lux = 1 lumen / m2", 10, 154, false, C_MUTED, C_WHITE);
            } else {
              draw_str("RE2020 (Remplace RT2012):", 10, 54, false, C_GREEN, C_WHITE);
              draw_str("Bbio : besoin bioclimatique", 10, 86, false, C_DARK, C_WHITE);
              draw_str("Cep  : conso energie primaire", 10, 116, false, C_DARK, C_WHITE);
              draw_str("Ic   : impact carbone (kgCO2/m2)", 10, 146, false, C_RED, C_WHITE);
            }
          }
        } else if (mod == 17) { // Chaine En, MCC & Batteries
          if (tab == 0) {
            if (full) {
              const char *bl[5] = {"ALIM", "DIST", "CONV", "TRAN", "AGIR"};
              for (int b = 0; b < 5; b++) {
                int16_t bx = (int16_t)(6 + b * 63);
                fill_rect(bx, 56, 56, 32, C_SEL); draw_str(bl[b], (int16_t)(bx + 12), 64, false, C_BLACK, C_SEL);
                if (b < 4) fill_rect((int16_t)(bx + 56), 71, 7, 2, C_RED);
              }
              draw_str("MCC: U=E+R.i | E=Ke.w | C=Kc.i", 10, 112, false, C_BLUE, C_WHITE);
              draw_str("w = 2.pi.N/60 | K(mNm/A)/1000", 10, 140, false, C_RED, C_WHITE);
              draw_str("Amperem. SERIE | Voltm. DERIV.", 10, 168, false, C_DARK, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              draw_str("Batt: Enom = U.Q | Eu = DoD.Enom", 10, 54, false, C_BLACK, C_WHITE);
              draw_str("Autonomie t = E_utile / P", 10, 84, false, C_BLUE, C_WHITE);
              draw_str("PV: P = Irrad(W/m2) . S . eta", 10, 114, false, C_DARK, C_WHITE);
              draw_str("AC Mono: U.I.cos(phi)", 10, 144, false, C_RED, C_WHITE);
              draw_str("AC Tri : sqrt(3).U.I.cos(phi)", 10, 174, false, C_RED, C_WHITE);
            }
          } else if (tab == 2) {
            if (full) {
              for (int i = 0; i < 5; i++) draw_calc_row(mcc, i, (int16_t)(48 + i * 22), 20, i == (scroll % 5));
              double w = 2.0*M_PI*mcc[0].val/60.0, K = mcc[3].val/1000.0;
              double cur = (K>1e-9)?mcc[1].val/K:0, fem = K*w, U = fem + mcc[2].val*cur;
              double Pu = mcc[1].val*w, Pa = U*cur;
              fill_rect(8, 166, 304, 48, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "i="); p = fmt_float(out1, p, sizeof(out1), cur, 2);
              p = str_append(out1, p, sizeof(out1), "A E="); p = fmt_float(out1, p, sizeof(out1), fem, 2);
              p = str_append(out1, p, sizeof(out1), "V U="); p = fmt_float(out1, p, sizeof(out1), U, 2); str_append(out1, p, sizeof(out1), "V");
              p = str_append(out2, 0, sizeof(out2), "Pu="); p = fmt_float(out2, p, sizeof(out2), Pu, 1);
              p = str_append(out2, p, sizeof(out2), "W eta="); p = fmt_float(out2, p, sizeof(out2), (Pa>0)?100*Pu/Pa:0, 1); str_append(out2, p, sizeof(out2), "%");
              draw_str(out1, 12, 173, false, C_WHITE, C_DARK); draw_str(out2, 12, 193, false, C_AMBER, C_DARK);
            } else {
              int oi = prev_scroll % 5, ni = scroll % 5;
              if (oi != ni) { draw_calc_row(mcc, oi, (int16_t)(48 + oi * 22), 20, false); draw_calc_row(mcc, ni, (int16_t)(48 + ni * 22), 20, true); }
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(batt_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double enom = batt_f[0].val * batt_f[1].val / 1000.0;
              double eu = enom * (batt_f[2].val / 100.0);
              double aut = (batt_f[3].val > 0) ? (eu * 1000.0) / batt_f[3].val : 0;
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Enom="); p = fmt_float(out1, p, sizeof(out1), enom, 2);
              p = str_append(out1, p, sizeof(out1), "kWh Eut="); p = fmt_float(out1, p, sizeof(out1), eu, 2); str_append(out1, p, sizeof(out1), "kWh");
              p = str_append(out2, 0, sizeof(out2), "Autonomie="); p = fmt_float(out2, p, sizeof(out2), aut, 2);
              p = str_append(out2, p, sizeof(out2), "h I="); p = fmt_float(out2, p, sizeof(out2), (batt_f[0].val>0)?batt_f[3].val/batt_f[0].val:0, 1); str_append(out2, p, sizeof(out2), "A");
              draw_str(out1, 12, 168, false, C_AMBER, C_DARK); draw_str(out2, 12, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(batt_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(batt_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        } else if (mod == 18) { // Thermodynamique Q=mc.dT
          if (tab == 0) {
            if (full) {
              draw_str("Chaleur: Q = m . c . dT (J)", 10, 56, false, C_BLACK, C_WHITE);
              draw_str("Eau liquide: c = 4185 J/(kg.K)", 10, 86, false, C_BLUE, C_WHITE);
              draw_str("Puissance: P = Q / dt (W)", 10, 118, false, C_RED, C_WHITE);
              draw_str("1 kWh = 3.6 MJ = 3600 kJ", 10, 150, false, C_DARK, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              draw_str("Changement etat: Q = m . L (J)", 10, 56, false, C_BLUE, C_WHITE);
              draw_str("Carnot max: eta = 1 - Tf / Tc (K)", 10, 88, false, C_RED, C_WHITE);
              draw_str("T(K) = T(degC) + 273.15", 10, 120, false, C_DARK, C_WHITE);
              draw_str("Gaz parfait: P.V = n . R . T", 10, 152, false, C_MUTED, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(q_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double QJ = q_f[0].val * q_f[1].val * q_f[2].val;
              double PkW = (q_f[3].val > 0) ? (QJ / q_f[3].val) / 1000.0 : 0;
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Q="); p = fmt_float(out1, p, sizeof(out1), QJ/1000.0, 0);
              p = str_append(out1, p, sizeof(out1), "kJ ("); p = fmt_float(out1, p, sizeof(out1), QJ/3.6e6, 2); str_append(out1, p, sizeof(out1), "kWh)");
              p = str_append(out2, 0, sizeof(out2), "Puissance P = "); p = fmt_float(out2, p, sizeof(out2), PkW, 2); str_append(out2, p, sizeof(out2), " kW");
              draw_str(out1, 12, 168, false, C_AMBER, C_DARK); draw_str(out2, 12, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(q_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(q_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }

        // ===== EE: TP ENERGIE 08..14 bis mod 19 =====
        } else if (mod == 19) {
          if (tab == 0) {
            if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
            int idx = scroll % 7;
            const TpCard *tp = &TP_EE_CARDS[idx];
            fill_rect(8, 45, 304, 21, C_SEL);
            draw_str(tp->title, 12, 48, false, C_BLACK, C_SEL);
            fill_rect(8, 70, 304, 34, C_BG); draw_str(tp->l1, 12, 80, false, C_BLACK, C_BG);
            fill_rect(8, 108, 304, 34, C_BG); draw_str(tp->l2, 12, 118, false, C_BLUE, C_BG);
            fill_rect(8, 146, 304, 34, C_SEL); draw_str(tp->l3, 12, 156, false, C_DARK, C_SEL);
            draw_str("Haut/Bas: TP 1/7..7/7 | -> Normes/Sch", 8, 198, false, C_MUTED, C_WHITE);
          } else if (tab == 1) {
            if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
            int idx = scroll % 7;
            const TpCard *nr = &TP_EE_NORMS[idx];
            fill_rect(8, 45, 304, 21, C_DARK);
            draw_str(nr->title, 12, 48, false, C_AMBER, C_DARK);
            fill_rect(8, 72, 304, 34, C_BG); draw_str(nr->l1, 12, 82, false, C_BLACK, C_BG);
            fill_rect(8, 112, 304, 34, C_BG); draw_str(nr->l2, 12, 122, false, C_BLUE, C_BG);
            fill_rect(8, 152, 304, 34, C_SEL); draw_str(nr->l3, 12, 162, false, C_DARK, C_SEL);
            draw_str("Haut/Bas: Fiches 1/7..7/7 | -> Schemas", 8, 198, false, C_MUTED, C_WHITE);
          } else if (tab == 2) {
            if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
            int sm = scroll % 3;
            if (sm == 0) {
              draw_str("TP09 Cycle R410A (P-h)  [1/3]", 8, 44, false, C_TEAL, C_WHITE);
              draw_tp_r410a(8, 62);
              draw_str("COP=(H1-H4)/(H2-H1) | Detente H3=H4", 10, 178, false, C_DARK, C_WHITE);
            } else if (sm == 1) {
              draw_str("TP14 Reponse Indicielle PID [2/3]", 8, 44, false, C_INDIGO, C_WHITE);
              draw_tp_pid(8, 62);
              draw_str("P:rapidite | I:es=0 | D:amortit A1%", 10, 178, false, C_DARK, C_WHITE);
            } else {
              draw_str("TP08/14b 2 sens & Pneum. [3/3]", 8, 44, false, C_RED, C_WHITE);
              draw_tp_km2(8, 62);
              draw_str("Dbl verrouill. meca+21-22 | RDU echapp.", 10, 178, false, C_DARK, C_WHITE);
            }
            draw_str("Haut/Bas: R410A / PID / KM1-Pneum", 8, 198, false, C_MUTED, C_WHITE);
          } else {
            sync_tp_ee_labels(tp_ee_f, false);
            int mode = ((int)round(tp_ee_f[0].val)) % 5;
            if (full) {
              for (int i = 0; i < 5; i++) draw_calc_row(tp_ee_f, i, (int16_t)(46 + i * 22), 20, i == (scroll % 5));
              double v1 = tp_ee_f[1].val, v2 = tp_ee_f[2].val, v3 = tp_ee_f[3].val, v4 = tp_ee_f[4].val;
              fill_rect(8, 162, 304, 54, C_DARK);
              if (mode == 0) {
                double qvh = v1 * 60.0, pu = 0.34 * qvh * v2, cop = (v3 > 0) ? pu / v3 : 0;
                p = str_append(out1, 0, sizeof(out1), "TP09 Qv="); p = fmt_float(out1, p, sizeof(out1), qvh, 0);
                p = str_append(out1, p, sizeof(out1), "m3/h Pu="); p = fmt_float(out1, p, sizeof(out1), pu, 0); str_append(out1, p, sizeof(out1), "W");
                p = str_append(out2, 0, sizeof(out2), "COP="); p = fmt_float(out2, p, sizeof(out2), cop, 2);
                p = str_append(out2, p, sizeof(out2), " (+/Unit:TP)");
                (void)v4;
              } else if (mode == 1) {
                double den = v4 * v3 * 0.98;
                double nex = (den > 1e-9) ? (v1 * v2 * 1.4) / den : 0;
                int32_t nceil = (int32_t)ceil(nex - 1e-9);
                p = str_append(out1, 0, sizeof(out1), "TP10 Nex="); p = fmt_float(out1, p, sizeof(out1), nex, 2);
                p = str_append(out1, p, sizeof(out1), " -> N="); fmt_int(out1, p, sizeof(out1), nceil);
                p = str_append(out2, 0, sizeof(out2), "Ptot(36W)="); p = fmt_int(out2, p, sizeof(out2), nceil * 36); str_append(out2, p, sizeof(out2), "W");
              } else if (mode == 2) {
                double qm3s = v2 / 3600000.0, ph = (v1 * 1e5) * qm3s, eta = (v3 > 0) ? 100.0 * ph / v3 : 0;
                p = str_append(out1, 0, sizeof(out1), "TP11 Phyd="); p = fmt_float(out1, p, sizeof(out1), ph, 1);
                p = str_append(out1, p, sizeof(out1), "W eta="); p = fmt_float(out1, p, sizeof(out1), eta, 1); str_append(out1, p, sizeof(out1), "%");
                p = str_append(out2, 0, sizeof(out2), "Hmax="); p = fmt_float(out2, p, sizeof(out2), v1 * 10.0, 1); str_append(out2, p, sizeof(out2), " mCE");
                (void)v4;
              } else if (mode == 3) {
                double vcms = (v2 > 0) ? (v1 / v2) * 100.0 : 0, vr = v3 * v4 * 100.0;
                p = str_append(out1, 0, sizeof(out1), "TP12 V="); p = fmt_float(out1, p, sizeof(out1), vcms, 2);
                str_append(out1, p, sizeof(out1), (vcms >= 3.0) ? "cm/s >=3 OK" : "cm/s <3 NOK");
                p = str_append(out2, 0, sizeof(out2), "Vrot="); p = fmt_float(out2, p, sizeof(out2), vr, 1);
                p = str_append(out2, p, sizeof(out2), "cm/s tmax="); p = fmt_float(out2, p, sizeof(out2), v1 / 0.03, 0); str_append(out2, p, sizeof(out2), "s");
              } else {
                double vms = v1 / 3.6, S = M_PI * v2 * v2, pv = 0.5 * 1.225 * S * vms * vms * vms, pb = pv * (16.0 / 27.0);
                double g = (v4 > 0) ? ((v4 - v3) / v4) * 100.0 : 0;
                p = str_append(out1, 0, sizeof(out1), "TP13 Pv="); p = fmt_float(out1, p, sizeof(out1), pv, 0);
                p = str_append(out1, p, sizeof(out1), "W Betz="); p = fmt_float(out1, p, sizeof(out1), pb, 0); str_append(out1, p, sizeof(out1), "W");
                p = str_append(out2, 0, sizeof(out2), "g="); p = fmt_float(out2, p, sizeof(out2), g, 1);
                str_append(out2, p, sizeof(out2), (g < 0) ? "% (Gen.)" : "% (Mot.)");
              }
              draw_str(out1, 12, 169, false, C_AMBER, C_DARK); draw_str(out2, 12, 190, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 5, ni = scroll % 5;
              if (oi != ni) { draw_calc_row(tp_ee_f, oi, (int16_t)(46 + oi * 22), 20, false); draw_calc_row(tp_ee_f, ni, (int16_t)(46 + ni * 22), 20, true); }
            }
          }

        // ===== POLE 6: SOLVEUR UNIVERSEL, F-CITY & SI mods 20..23 =====
        } else if (mod == 20) { // Solveur Universel + Unites
          const EqDef *eq = &EQS[eq_idx];
          double si[4] = {0, 0, 0, 0};
          for (int i = 0; i < eq->nvars; i++) {
            const UnitGroup *ug = &UGROUPS[eq->ukind[i]];
            uint8_t ui = eq_uidx[i] % ug->count;
            si[i] = eq_vals[i] * ug->opts[ui].factor;
          }
          double res_si = 0.0;
          char iso_str[44] = "";
          bool eq_ok = solve_universal_eq(eq_idx, eq_unk, si, &res_si, iso_str, sizeof(iso_str));
          const UnitGroup *ug_out = &UGROUPS[eq->ukind[eq_unk]];
          uint8_t ui_out = eq_uidx[eq_unk] % ug_out->count;
          double res_disp = res_si / ug_out->opts[ui_out].factor;

          if (tab == 0) {
            int nrows = eq->nvars + 1;
            int sel = scroll % nrows;
            if (!full) fill_rect(0, 42, 320, 114, C_WHITE);
            // Row 0: choose unknown
            {
              eadk_color_t bg = (sel == 0) ? C_SEL : C_BG;
              fill_rect(8, 44, 304, 19, bg);
              p = str_append(out1, 0, sizeof(out1), "Inconnue: "); p = str_append(out1, p, sizeof(out1), eq->vname[eq_unk]);
              p = str_append(out1, p, sizeof(out1), " (OK=chg)");
              draw_str(out1, 12, 46, false, C_INDIGO, bg);
            }
            // Rows 1..nvars-1: known inputs
            int r_idx = 1;
            for (int v = 0; v < eq->nvars; v++) {
              if (v == eq_unk) continue;
              int16_t y = (int16_t)(44 + r_idx * 21);
              eadk_color_t bg = (sel == r_idx) ? C_SEL : C_BG;
              fill_rect(8, y, 304, 19, bg);
              const UnitGroup *ug = &UGROUPS[eq->ukind[v]];
              const char *un = ug->opts[eq_uidx[v] % ug->count].name;
              p = str_append(out1, 0, sizeof(out1), eq->vname[v]); p = str_append(out1, p, sizeof(out1), "=");
              p = fmt_float(out1, p, sizeof(out1), eq_vals[v], 3);
              p = str_append(out1, p, sizeof(out1), " ["); p = str_append(out1, p, sizeof(out1), un); str_append(out1, p, sizeof(out1), "]");
              draw_str(out1, 12, (int16_t)(y + 2), false, C_BLACK, bg);
              r_idx++;
            }
            // Last row: output unit
            {
              int16_t y = (int16_t)(44 + r_idx * 21);
              eadk_color_t bg = (sel == r_idx) ? C_SEL : C_BG;
              fill_rect(8, y, 304, 19, bg);
              p = str_append(out1, 0, sizeof(out1), "Unite resultat: [");
              p = str_append(out1, p, sizeof(out1), ug_out->opts[ui_out].name);
              str_append(out1, p, sizeof(out1), "] (+ chg)");
              draw_str(out1, 12, (int16_t)(y + 2), false, C_BLUE, bg);
            }
            fill_rect(8, 156, 304, 60, C_DARK);
            draw_str(eq_ok ? iso_str : "Division par zero / Domaine", 12, 161, false, C_AMBER, C_DARK);
            if (eq_ok) {
              p = str_append(out2, 0, sizeof(out2), eq->vsym[eq_unk]); p = str_append(out2, p, sizeof(out2), " = ");
              p = fmt_float(out2, p, sizeof(out2), res_disp, 4); p = str_append(out2, p, sizeof(out2), " ");
              str_append(out2, p, sizeof(out2), ug_out->opts[ui_out].name);
              draw_str(out2, 12, 181, false, C_WHITE, C_DARK);
              draw_str("OK:Nb | +/Toolbox:Unite | ->Catalog.", 12, 200, false, C_MUTED, C_DARK);
            }
          } else if (tab == 1) {
            int idx_sel = scroll % 16, prev_idx_sel = prev_scroll % 16;
            int start = (idx_sel > 5) ? idx_sel - 5 : 0, prev_start = (prev_idx_sel > 5) ? prev_idx_sel - 5 : 0;
            if (full || start != prev_start) {
              if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
              for (int i = 0; i < 6 && start + i < 16; i++) {
                int idx = start + i; int16_t y = (int16_t)(46 + i * 26);
                eadk_color_t bg = (idx == idx_sel) ? C_SEL : C_BG;
                fill_rect(8, y, 304, 23, bg);
                p = str_append(out1, 0, sizeof(out1), EQS[idx].name); p = str_append(out1, p, sizeof(out1), ": ");
                str_append(out1, p, sizeof(out1), EQS[idx].formula);
                draw_str(out1, 12, (int16_t)(y + 4), false, C_BLACK, bg);
              }
              draw_str("OK: Charger equation dans Solveur", 8, 204, false, C_INDIGO, C_WHITE);
            } else if (idx_sel != prev_idx_sel) {
              for (int k = 0; k < 2; k++) {
                int idx = (k == 0) ? prev_idx_sel : idx_sel;
                int row = idx - start;
                if (row >= 0 && row < 6) {
                  int16_t y = (int16_t)(46 + row * 26);
                  eadk_color_t bg = (idx == idx_sel) ? C_SEL : C_BG;
                  fill_rect(8, y, 304, 23, bg);
                  p = str_append(out1, 0, sizeof(out1), EQS[idx].name); p = str_append(out1, p, sizeof(out1), ": ");
                  str_append(out1, p, sizeof(out1), EQS[idx].formula);
                  draw_str(out1, 12, (int16_t)(y + 4), false, C_BLACK, bg);
                }
              }
            }
          } else {
            if (full) {
              fill_rect(8, 45, 304, 22, C_SEL);
              draw_str(eq->name, 12, 49, false, C_INDIGO, C_SEL);
              p = str_append(out1, 0, sizeof(out1), "1) Loi: "); str_append(out1, p, sizeof(out1), eq->formula);
              draw_str(out1, 12, 74, false, C_BLACK, C_WHITE);
              p = str_append(out1, 0, sizeof(out1), "2) Isoler: "); str_append(out1, p, sizeof(out1), iso_str);
              draw_str(out1, 12, 98, false, C_BLUE, C_WHITE);
              p = str_append(out1, 0, sizeof(out1), "3) SI = "); fmt_float(out1, p, sizeof(out1), res_si, 4);
              draw_str(out1, 12, 124, false, C_DARK, C_WHITE);
              fill_rect(8, 152, 304, 56, C_DARK);
              p = str_append(out2, 0, sizeof(out2), "4) "); p = str_append(out2, p, sizeof(out2), eq->vsym[eq_unk]);
              p = str_append(out2, p, sizeof(out2), " = "); p = fmt_float(out2, p, sizeof(out2), res_disp, 4);
              p = str_append(out2, p, sizeof(out2), " "); str_append(out2, p, sizeof(out2), ug_out->opts[ui_out].name);
              draw_str(out2, 14, 170, false, C_AMBER, C_DARK);
            }
          }
        } else if (mod == 21) { // TD F-City & SysML
          if (tab == 0) {
            if (full) {
              draw_str("k =", 10, 56, false, C_BLACK, C_WHITE); draw_frac(36, 63, "Z1.Z3", "Z2.Z4", C_BLUE, C_WHITE);
              draw_str("= 0.1005", 90, 56, false, C_BLUE, C_WHITE);
              draw_str("Tr = lmgcosA + Rma + RmgsinA + RF", 10, 100, false, C_DARK, C_WHITE);
              draw_str("Tm=", 10, 140, false, C_BLACK, C_WHITE); draw_frac(40, 147, "Tr.k", "etaT", C_BLUE, C_WHITE);
              draw_str("Ni-Mh 14.4kWh | DoD 80% = 11.52", 10, 184, false, C_MUTED, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              draw_str("Bete a cornes: A qui? Sur quoi? But", 10, 52, false, C_BLUE, C_WHITE);
              draw_str("Pieuvre: FP (2 mil.) | FC (1 mil.)", 10, 82, false, C_DARK, C_WHITE);
              draw_str("SysML: req, uc, bdd, ibd(M/E/I), stm", 10, 114, false, C_BLACK, C_WHITE);
              draw_str("CdCF: Critere + Niveau + Flexib.", 10, 146, false, C_DARK, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(fcity, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              double kr = (17.0*13.0)/(50.0*44.0), R = 0.278, al = atan(fcity[1].val/100.0), v = fcity[2].val/3.6;
              double fa = 0.5*1.2*v*v*0.37*2.1, m = fcity[0].val;
              double tr = 0.0104*m*9.81*cos(al) + R*m*9.81*sin(al) + R*fa;
              double tm = (fcity[3].val>0)?(tr*kr)/fcity[3].val:0, wm = v/(R*kr);
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "Tr="); p = fmt_float(out1, p, sizeof(out1), tr, 1);
              p = str_append(out1, p, sizeof(out1), "Nm Tm="); p = fmt_float(out1, p, sizeof(out1), tm, 2); str_append(out1, p, sizeof(out1), "Nm");
              p = str_append(out2, 0, sizeof(out2), "wm="); p = fmt_float(out2, p, sizeof(out2), wm, 1);
              p = str_append(out2, p, sizeof(out2), "rd/s P="); p = fmt_float(out2, p, sizeof(out2), (tm*wm)/1000.0, 2); str_append(out2, p, sizeof(out2), "kW");
              draw_str(out1, 12, 168, false, C_WHITE, C_DARK); draw_str(out2, 12, 188, false, C_AMBER, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(fcity, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(fcity, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        } else if (mod == 22) { // Definitions
          if (!full) fill_rect(0, 42, 320, 178, C_WHITE);
          int min_i = (tab == 0) ? 0 : (tab == 1) ? 4 : 8;
          int idx = min_i + (scroll % 4);
          const DefItem *d = &DEFS[idx];
          fill_rect(8, 50, 304, 24, C_SEL); draw_str(d->title, 12, 55, false, C_BLACK, C_SEL);
          fill_rect(8, 82, 304, 86, C_BG);
          draw_str(d->line1, 14, 92, false, C_DARK, C_BG);
          draw_str(d->line2, 14, 114, false, C_DARK, C_BG);
          draw_str(d->line3, 14, 136, false, C_DARK, C_BG);
        } else if (mod == 23) { // Conversions & Constantes SI
          if (tab == 0) {
            if (full) {
              draw_str("1 m/s = 3.6 km/h | w = 2.pi.N / 60", 10, 56, false, C_BLUE, C_WHITE);
              draw_str("1 GPa = 1000 MPa = 1000 N/mm2", 10, 88, false, C_DARK, C_WHITE);
              draw_str("1 kWh = 3.6 MJ | 1 bar = 0.1 MPa", 10, 120, false, C_DARK, C_WHITE);
              draw_str("Pente %: alpha = atan(pente / 100)", 10, 152, false, C_RED, C_WHITE);
            }
          } else if (tab == 1) {
            if (full) {
              draw_str("g = 9.81 m/s2 | c = 3.00e8 m/s", 10, 52, false, C_BLUE, C_WHITE);
              draw_str("NA = 6.022e23 | F = 96485 C/mol", 10, 82, false, C_DARK, C_WHITE);
              draw_str("h = 6.626e-34 | R = 8.314 J/molK", 10, 112, false, C_DARK, C_WHITE);
              draw_str("I0 son = 1e-12 W/m2 | e = 1.6e-19C", 10, 142, false, C_RED, C_WHITE);
              draw_str("Eau: c=4185 J/kgK, rho=1000 kg/m3", 10, 172, false, C_TEAL, C_WHITE);
            }
          } else {
            if (full) {
              for (int i = 0; i < 4; i++) draw_calc_row(conv_f, i, (int16_t)(48 + i * 24), 21, i == (scroll % 4));
              fill_rect(8, 160, 304, 52, C_DARK);
              p = str_append(out1, 0, sizeof(out1), "V="); p = fmt_float(out1, p, sizeof(out1), conv_f[0].val/3.6, 2);
              p = str_append(out1, p, sizeof(out1), "m/s w="); p = fmt_float(out1, p, sizeof(out1), 2.0*M_PI*conv_f[1].val/60.0, 1); str_append(out1, p, sizeof(out1), "rd/s");
              p = str_append(out2, 0, sizeof(out2), "E="); p = fmt_float(out2, p, sizeof(out2), conv_f[2].val*1000.0, 0);
              p = str_append(out2, p, sizeof(out2), "MPa ang="); p = fmt_float(out2, p, sizeof(out2), atan(conv_f[3].val/100.0)*180.0/M_PI, 2); str_append(out2, p, sizeof(out2), "deg");
              draw_str(out1, 12, 168, false, C_AMBER, C_DARK); draw_str(out2, 12, 188, false, C_WHITE, C_DARK);
            } else {
              int oi = prev_scroll % 4, ni = scroll % 4;
              if (oi != ni) { draw_calc_row(conv_f, oi, (int16_t)(48 + oi * 24), 21, false); draw_calc_row(conv_f, ni, (int16_t)(48 + ni * 24), 21, true); }
            }
          }
        }
      }

      prev_lvl = nav_level;
      prev_mod = mod;
      prev_tab = tab;
      prev_scroll = scroll;
      force_full = false;
      dirty = false;
    }

    eadk_timing_msleep(20);
    uint64_t k = eadk_keyboard_scan();

    if (key_just_pressed(k, eadk_key_home)) {
      nav_level = 0; tab = 0; scroll = 0; dirty = true;
    } else if (nav_level == 0) {
      if (key_just_pressed(k, eadk_key_right)) { home_idx = (home_idx + 1) % 4; dirty = true; }
      else if (key_just_pressed(k, eadk_key_left)) { home_idx = (home_idx + 3) % 4; dirty = true; }
      else if (key_just_pressed(k, eadk_key_down) || key_just_pressed(k, eadk_key_up)) { home_idx = (home_idx + 2) % 4; dirty = true; }
      else if (key_just_pressed(k, eadk_key_ok) || key_just_pressed(k, eadk_key_exe)) {
        if (home_idx == 2) { nav_level = 1; spec_idx = 0; }
        else { cat_idx = (home_idx == 0) ? 0 : (home_idx == 1) ? 1 : 6; nav_level = 2; sub_idx = 0; }
        dirty = true;
      } else {
        const eadk_key_t nums[4] = {eadk_key_one, eadk_key_two, eadk_key_three, eadk_key_four};
        for (int n = 0; n < 4; n++) {
          if (key_just_pressed(k, nums[n])) {
            home_idx = n;
            if (n == 2) { nav_level = 1; spec_idx = 0; }
            else { cat_idx = (n == 0) ? 0 : (n == 1) ? 1 : 6; nav_level = 2; sub_idx = 0; }
            dirty = true; break;
          }
        }
      }
    } else if (nav_level == 1) {
      if (key_just_pressed(k, eadk_key_back)) { nav_level = 0; dirty = true; }
      else if (key_just_pressed(k, eadk_key_right)) { spec_idx = (spec_idx + 1) % 4; dirty = true; }
      else if (key_just_pressed(k, eadk_key_left)) { spec_idx = (spec_idx + 3) % 4; dirty = true; }
      else if (key_just_pressed(k, eadk_key_down) || key_just_pressed(k, eadk_key_up)) { spec_idx = (spec_idx + 2) % 4; dirty = true; }
      else if (key_just_pressed(k, eadk_key_ok) || key_just_pressed(k, eadk_key_exe)) {
        cat_idx = 2 + spec_idx; sub_idx = 0; nav_level = 2; dirty = true;
      } else {
        const eadk_key_t nums[4] = {eadk_key_one, eadk_key_two, eadk_key_three, eadk_key_four};
        for (int n = 0; n < 4; n++) {
          if (key_just_pressed(k, nums[n])) { spec_idx = n; cat_idx = 2 + n; sub_idx = 0; nav_level = 2; dirty = true; break; }
        }
      }
    } else if (nav_level == 2) {
      int cnt = CATS[cat_idx].count;
      int cols = (cnt == 4) ? 2 : (cnt <= 3 ? cnt : 3);
      if (key_just_pressed(k, eadk_key_back)) { nav_level = (cat_idx >= 2 && cat_idx <= 5) ? 1 : 0; dirty = true; }
      else if (key_just_pressed(k, eadk_key_right)) { sub_idx = (sub_idx + 1) % cnt; dirty = true; }
      else if (key_just_pressed(k, eadk_key_left)) { sub_idx = (sub_idx + cnt - 1) % cnt; dirty = true; }
      else if (key_just_pressed(k, eadk_key_down) && cnt > cols) { sub_idx = (sub_idx + cols < cnt) ? (sub_idx + cols) : (sub_idx % cols); if (sub_idx >= cnt) sub_idx = cnt - 1; dirty = true; }
      else if (key_just_pressed(k, eadk_key_up) && cnt > cols) { sub_idx = (sub_idx >= cols) ? (sub_idx - cols) : ((sub_idx + cols < cnt) ? (sub_idx + cols) : sub_idx); dirty = true; }
      else if (key_just_pressed(k, eadk_key_ok) || key_just_pressed(k, eadk_key_exe)) {
        mod = CATS[cat_idx].first_mod + sub_idx; nav_level = 3; tab = 0; scroll = 0; dirty = true;
      } else {
        const eadk_key_t nums[5] = {eadk_key_one, eadk_key_two, eadk_key_three, eadk_key_four, eadk_key_five};
        for (int n = 0; n < cnt && n < 5; n++) {
          if (key_just_pressed(k, nums[n])) { sub_idx = n; mod = CATS[cat_idx].first_mod + n; nav_level = 3; tab = 0; scroll = 0; dirty = true; break; }
        }
      }
    } else {
      int ntabs = get_ntabs(mod);
      if (key_just_pressed(k, eadk_key_back)) { nav_level = 2; scroll = 0; dirty = true; }
      else if (key_just_pressed(k, eadk_key_left)) { tab = (tab + ntabs - 1) % ntabs; scroll = 0; dirty = true; }
      else if (key_just_pressed(k, eadk_key_right)) { tab = (tab + 1) % ntabs; scroll = 0; dirty = true; }
      else if (key_just_pressed(k, eadk_key_down)) { scroll++; dirty = true; }
      else if (key_just_pressed(k, eadk_key_up) && scroll > 0) { scroll--; dirty = true; }
      else if (mod == 10 && tab == 0 && (key_just_pressed(k, eadk_key_ok) || key_just_pressed(k, eadk_key_exe))) {
        eq_idx = 0; init_eq_state(0, eq_vals, eq_uidx, &eq_unk);
        mod = 20; tab = 0; scroll = 0; force_full = true; dirty = true;
      }
      else if (mod == 19 && tab == 3 && (key_just_pressed(k, eadk_key_plus) || key_just_pressed(k, eadk_key_toolbox) || key_just_pressed(k, eadk_key_var))) {
        int next_m = (((int)round(tp_ee_f[0].val) + 1) % 5 + 5) % 5;
        tp_ee_f[0].val = (double)next_m;
        sync_tp_ee_labels(tp_ee_f, true);
        force_full = true; dirty = true;
      }
      else if (mod == 20 && tab == 1 && (key_just_pressed(k, eadk_key_ok) || key_just_pressed(k, eadk_key_exe))) {
        eq_idx = scroll % 16; init_eq_state(eq_idx, eq_vals, eq_uidx, &eq_unk);
        tab = 0; scroll = 0; force_full = true; dirty = true;
      }
      else if (mod == 20 && tab == 0 && (key_just_pressed(k, eadk_key_plus) || key_just_pressed(k, eadk_key_toolbox) || key_just_pressed(k, eadk_key_var))) {
        const EqDef *eq = &EQS[eq_idx];
        int nrows = eq->nvars + 1;
        int sel = scroll % nrows;
        if (sel == eq->nvars) {
          uint8_t cnt = UGROUPS[eq->ukind[eq_unk]].count;
          eq_uidx[eq_unk] = (uint8_t)((eq_uidx[eq_unk] + 1) % cnt);
        } else if (sel >= 1) {
          int r_idx = 1;
          for (int v = 0; v < eq->nvars; v++) {
            if (v == eq_unk) continue;
            if (r_idx == sel) {
              uint8_t cnt = UGROUPS[eq->ukind[v]].count;
              eq_uidx[v] = (uint8_t)((eq_uidx[v] + 1) % cnt);
              break;
            }
            r_idx++;
          }
        }
        force_full = true; dirty = true;
      }
      else if (has_calc_tab(mod, tab) && (key_just_pressed(k, eadk_key_ok) || key_just_pressed(k, eadk_key_exe))) {
        if (mod == 0) edit_number_popup(quad_f[scroll % 4].label, &quad_f[scroll % 4].val);
        else if (mod == 1) edit_number_popup(cpx_f[scroll % 2].label, &cpx_f[scroll % 2].val);
        else if (mod == 3) edit_number_popup(sui_f[scroll % 4].label, &sui_f[scroll % 4].val);
        else if (mod == 4) edit_number_popup(meca_f[scroll % 3].label, &meca_f[scroll % 3].val);
        else if (mod == 5) edit_number_popup(elec_f[scroll % 4].label, &elec_f[scroll % 4].val);
        else if (mod == 6) edit_number_popup(pc_f[scroll % 4].label, &pc_f[scroll % 4].val);
        else if (mod == 7 && tab == 2) edit_number_popup(bame_f[scroll % 5].label, &bame_f[scroll % 5].val);
        else if (mod == 7 && tab == 3) edit_number_popup(pfs[scroll % 4].label, &pfs[scroll % 4].val);
        else if (mod == 8 && tab == 1) edit_number_popup(verin_f[scroll % 5].label, &verin_f[scroll % 5].val);
        else if (mod == 8 && tab == 2) edit_number_popup(pot_f[scroll % 5].label, &pot_f[scroll % 5].val);
        else if (mod == 10) edit_number_popup(rdm[scroll % 6].label, &rdm[scroll % 6].val);
        else if (mod == 11) edit_number_popup(frot[scroll % 3].label, &frot[scroll % 3].val);
        else if (mod == 12) edit_number_popup(fm[scroll % 3].label, &fm[scroll % 3].val);
        else if (mod == 13) edit_number_popup(can_f[scroll % 4].label, &can_f[scroll % 4].val);
        else if (mod == 14 && tab == 1) edit_number_popup(ip_f[scroll % 5].label, &ip_f[scroll % 5].val);
        else if (mod == 14 && tab == 2) edit_number_popup(bin_f[scroll % 2].label, &bin_f[scroll % 2].val);
        else if (mod == 15) edit_number_popup(therm_f[scroll % 4].label, &therm_f[scroll % 4].val);
        else if (mod == 17 && tab == 2) edit_number_popup(mcc[scroll % 5].label, &mcc[scroll % 5].val);
        else if (mod == 17 && tab == 3) edit_number_popup(batt_f[scroll % 4].label, &batt_f[scroll % 4].val);
        else if (mod == 18) edit_number_popup(q_f[scroll % 4].label, &q_f[scroll % 4].val);
        else if (mod == 19 && tab == 3) {
          int fi = scroll % 5;
          edit_number_popup(tp_ee_f[fi].label, &tp_ee_f[fi].val);
          sync_tp_ee_labels(tp_ee_f, fi == 0);
        }
        else if (mod == 20 && tab == 0) {
          const EqDef *eq = &EQS[eq_idx];
          int nrows = eq->nvars + 1;
          int sel = scroll % nrows;
          if (sel == 0) {
            eq_unk = (eq_unk + 1) % eq->nvars;
          } else if (sel == eq->nvars) {
            uint8_t cnt = UGROUPS[eq->ukind[eq_unk]].count;
            eq_uidx[eq_unk] = (uint8_t)((eq_uidx[eq_unk] + 1) % cnt);
          } else {
            int r_idx = 1;
            for (int v = 0; v < eq->nvars; v++) {
              if (v == eq_unk) continue;
              if (r_idx == sel) {
                edit_number_popup(eq->vname[v], &eq_vals[v]);
                break;
              }
              r_idx++;
            }
          }
        }
        else if (mod == 21) edit_number_popup(fcity[scroll % 4].label, &fcity[scroll % 4].val);
        else if (mod == 23) edit_number_popup(conv_f[scroll % 4].label, &conv_f[scroll % 4].val);
        force_full = true;
        dirty = true;
      }
    }

    prev_keys = k;
  }
  return 0;
}
`;
}
