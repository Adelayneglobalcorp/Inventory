import { describe, expect, it } from "vitest";
import { parseDealMessage } from "./dealImport";

// Mensajes reales tal como llegan por WhatsApp (diciembre 2026).
const M1 = `1424 NW 2nd Ave, Fort Lauderdale, FL 33311
3 Beds | 2 Baths | 1,358 sf | 0.15 acres

CBS single-family home in the Progresso neighborhood. Currently rented for $2,295/month on a month-to-month lease. Buyer to assume tenant with 30 days' notice to vacate. Drive-by only. Do not stop or disturb tenants.

Asking: $339,990
https://www.dropbox.com/scl/fo/r2qa3xt2cw4rotp6h79dn/AOfdxoqFjmepWXa1EAx685Q?rlkey=tiab04rqujm1oqbahntddt9tk&dl=0`;

const M2 = `1801 NW 59th Way, Sunrise, FL 33313
3 Beds | 2 Baths | 1,611 sf | 1970 built

Single-family pool home situated on a spacious lot with a large driveway in an established Sunrise neighborhood. Excellent fix and flip or buy and hold opportunity. Showings by appointment only.

Comparables:
6231 NW 18th St, Sunrise, FL 33313 | Sold $530,000 | Remodeled
6091 NW 19th St, Sunrise, FL 33313 | Sold $544,000 | Remodeled

Asking: $295,000
ARV: $500,000+
https://www.dropbox.com/scl/fo/06m982w7lo49bbhhigaxc/ALmdjOXLzK3eahttv0tan38?rlkey=wnwc6c653f0e982tj5aci7j3e&dl=0`;

const M3 = `1008 N 18th Court, Hollywood, FL 33020
3 Beds | 3 Baths | 1,337 sf | 0.12 acres | 1924 built

Legal CBS triplex located east of Dixie Hwy near Young Circle in Flood Zone X.

2/1 rented for $1,500/mo
1/1 rented for $1,590/mo
studio rented for $1,200/mo.

no written leases. Current gross rental income of $4,290/mo ($51,480 annually). Estimated market rents range from $4,600 to $6,500/mo, providing rental upside. Located within an A-rated elementary school district. Buyer to assume tenants. Occupied, showing by appointment only.

Asking: $569,000
https://www.dropbox.com/scl/fo/8oeni0v1a6kqbbe15pkbx/AFc2Ag22-4uOsaOjFe_PvJc?rlkey=n0nkhn8b9qlwtbxr8i4p3wsf8&st=oo6o8ca6&dl=0`;

const M4 = `216 NW 7th Ct, Hallandale Beach, FL 33009
4 Beds | 2 Baths | 2,475 sf | 0.13 acres

Two homes on one lot in Hallandale Beach requiring full renovation. Excellent opportunity for a fix and flip or long-term rental investment with potential for two income streams. Vacant. Showings by appointment with 24-hour notice.

Comparables:
221 NE 4th St | 3 Beds | 3 Baths | Sold $596,000 | Smaller
1419 S 24th Terrace | 3 Beds | 2 Baths | Sold $535,000 | Smaller

Asking: $330,000
ARV: $600,000
https://www.dropbox.com/scl/fo/b20xlv16ubpeukozd5351/ALVM6w8Od2ta8BhnFphWLqM?rlkey=llm25ipqlk804w8q75oyv8chj&dl=0`;

const M5 = `3031 NW 21st St, Fort Lauderdale, FL 33311
4 Beds | 2 Baths | 1,910 sf | 0.15 acres

CBS single-family home requiring a full rehab. Currently occupied. Drive-by only. Do not stop or disturb occupants.

Asking: $319,990
https://www.dropbox.com/scl/fo/6y5s4ct8im23gcns3ff6n/AKoaehpx4vjFistHey4PsHs?rlkey=bf0gkc2lc1vdo6u56x519nc96&dl=0`;

describe("parseDealMessage", () => {
  it("1424 NW 2nd Ave: rentada, sin ARV ni año", () => {
    const r = parseDealMessage(M1);
    expect(r.fields).toMatchObject({
      title: "1424 NW 2nd Ave", address: "1424 NW 2nd Ave", city: "Fort Lauderdale", state: "FL", zip_code: "33311",
      bedrooms: 3, bathrooms: 2, sqft: 1358, price: 339990, monthly_rent: 2295, property_type: "Single Family",
    });
    expect(r.fields.description).toContain("Progresso");
    expect(r.fields.description).toContain("Lot size: 0.15 acres.");
    expect(r.fields.description).not.toContain("Asking");
    expect(r.fields.description).not.toContain("dropbox");
    expect(r.dropboxUrl).toContain("r2qa3xt2cw4rotp6h79dn");
    expect(r.missing).toEqual(["year_built", "arv", "rehab_cost", "other_costs", "operating_expenses"]);
  });

  it("1801 NW 59th Way: año, ARV con '+' y comparables en la descripción", () => {
    const r = parseDealMessage(M2);
    expect(r.fields).toMatchObject({ city: "Sunrise", year_built: 1970, price: 295000, arv: 500000, sqft: 1611 });
    expect(r.fields.monthly_rent).toBeUndefined();
    expect(r.fields.description).toContain("Sold $530,000");
    expect(r.missing).toEqual(["rehab_cost", "other_costs", "monthly_rent", "operating_expenses"]);
  });

  it("1008 N 18th Court: triplex con renta bruta total", () => {
    const r = parseDealMessage(M3);
    expect(r.fields).toMatchObject({
      address: "1008 N 18th Court", city: "Hollywood", zip_code: "33020",
      bathrooms: 3, year_built: 1924, price: 569000, monthly_rent: 4290, property_type: "Multi-Family (Triplex)",
    });
    expect(r.dropboxUrl).toContain("st=oo6o8ca6");
  });

  it("216 NW 7th Ct: dos casas, comparables sin ciudad", () => {
    const r = parseDealMessage(M4);
    expect(r.fields).toMatchObject({
      city: "Hallandale Beach", bedrooms: 4, sqft: 2475, price: 330000, arv: 600000,
      property_type: "Multi-Family (2 homes)",
    });
    expect(r.fields.description).toContain("221 NE 4th St | 3 Beds");
  });

  it("3031 NW 21st St: lo mínimo", () => {
    const r = parseDealMessage(M5);
    expect(r.fields).toMatchObject({ bedrooms: 4, sqft: 1910, price: 319990, property_type: "Single Family" });
    expect(r.missing).toContain("arv");
  });

  it("mensaje sin formato: no inventa nada", () => {
    const r = parseDealMessage("Hola, mira esta casa https://www.dropbox.com/scl/fo/abc/def?rlkey=x&dl=0");
    expect(r.fields.address).toBeUndefined();
    expect(r.fields.price).toBeUndefined();
    expect(r.dropboxUrl).toContain("/scl/fo/abc/");
    expect(r.missing).toContain("address");
  });
});
