INSERT INTO customers (id, name, street, zip, city, email, phone) VALUES
  (1, 'Müller Bau GmbH', 'Hauptstr. 12', '12345', 'Musterstadt', 'info@muellerbau.de', '+49 123 456789'),
  (2, 'Schmidt Elektroinstallation', 'Am Markt 5', '54321', 'Beispielstadt', 'kontakt@schmidtelektro.de', '+49 987 654321');

INSERT INTO suppliers (id, name, street, zip, city, email, phone) VALUES
  (1, 'Gröde & Gräfe', 'Lieferweg 3', '11111', 'Lieferstadt', 'vertrieb@groede-graefe.de', '+49 111 222333'),
  (2, 'BauMarkt Nord', 'Baumarktstraße 10', '22222', 'Baumarktstadt', 'service@baumarktnord.de', '+49 222 333444');

INSERT INTO accounts (id, name, iban, bic) VALUES
  (1, 'Betriebskonto', 'DE89 3704 0044 0532 0130 00', 'COBADEFFXXX'),
  (2, 'Kasse Handwerk', 'DE12 2004 0044 0532 0130 01', 'COBADEFFXXX');
