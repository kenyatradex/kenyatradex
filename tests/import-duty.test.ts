import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { calculateCargoDuty, calculateCrsp, calculateVehicleDuty } from "../app/utils/import-duty.ts";
import { calculatorFuel, searchVehicles } from "../app/utils/vehicle-crsp.ts";

function close(actual: number, expected: number) {
  assert.ok(Math.abs(actual - expected) < 0.01, `expected ${actual} to be close to ${expected}`);
}

describe("legacy import duty formulas", () => {
  it("calculates vehicle import duty using CRSP, age, fuel and engine size", () => {
    const result = calculateVehicleDuty({ crsp: 3_200_000, engineCc: 1490, fuel: "petrol", age: "3" });

    close(result.customsValue, 1_029_885.0574712643);
    close(result.importDuty, 360_459.7701149425);
    close(result.exciseRate, 0.2);
    close(result.exciseDuty, 278_068.9655172414);
    close(result.vat, 266_946.2068965517);
    close(result.rdl, 20_597.7011494253);
    close(result.idf, 25_747.1264367816);
    close(result.total, 951_819.7701149427);
  });

  it("calculates cargo import duty using CIF, exchange rate and EAC CET category", () => {
    const result = calculateCargoDuty({ cif: 15_000, exchangeRate: 130, cargoType: "finished" });

    close(result.cifKes, 1_950_000);
    close(result.dutyRate, 0.25);
    close(result.importDuty, 487_500);
    close(result.vat, 390_000);
    close(result.rdl, 39_000);
    close(result.idf, 48_750);
    close(result.total, 965_250);
  });

  it("uses the legacy 10% electric vehicle excise rate", () => {
    const result = calculateVehicleDuty({ crsp: 3_200_000, engineCc: 1490, fuel: "electric", age: "3" });

    close(result.exciseRate, 0.1);
    close(result.exciseDuty, 139_034.4827586207);
    close(result.total, 790_539.7701149426);
  });

  it("supports the legacy selected goods 45% cargo category", () => {
    const result = calculateCargoDuty({ cif: 15_000, exchangeRate: 130, cargoType: "selected" });

    close(result.dutyRate, 0.45);
    close(result.importDuty, 877_500);
    close(result.total, 1_417_650);
  });

  it("finds CRSP from customs value using the legacy divisor and depreciation schedule", () => {
    const result = calculateCrsp({ customsValue: 868_966, engineCc: 1490, fuel: "petrol", age: "3" });

    close(result.crsp, 2_700_001.5);
    close(result.verificationCustomsValue, 868_966);
    close(result.depreciation, 0.3);
    close(result.divisor, 2.175);
  });

  it("charges hybrids by combustion fuel, whatever the engine size", () => {
    for (const engineCc of [1200, 1800, 3500]) {
      close(calculateVehicleDuty({ crsp: 3_200_000, engineCc, fuel: "hybrid-petrol", age: "3" }).exciseRate, 0.25);
      close(calculateVehicleDuty({ crsp: 3_200_000, engineCc, fuel: "hybrid-diesel", age: "3" }).exciseRate, 0.35);
    }
  });

  it("matches the worked examples printed on the calculator page", () => {
    const car = calculateVehicleDuty({ crsp: 2_175_000, engineCc: 1490, fuel: "petrol", age: "new" });
    close(car.customsValue, 1_000_000);
    close(car.total, 924_200);
    close(calculateCargoDuty({ cif: 1000, exchangeRate: 130, cargoType: "finished" }).total, 64_350);
    close(calculateCrsp({ customsValue: 1_000_000, engineCc: 1490, fuel: "petrol", age: "new" }).crsp, 2_175_000);
  });

  it("removes only import duty from VAT-only goods", () => {
    const result = calculateCargoDuty({ cif: 1000, exchangeRate: 130, cargoType: "vat_only" });
    close(result.importDuty, 0);
    close(result.total, 130_000 * 0.205);
  });
});

describe("vehicle CRSP search", () => {
  const car = {
    id: "1", make: "TOYOTA", model: "FIELDER", chassisCode: "DBA-NZE161G", lookupCode: "NZE161G", engineCc: 1496,
    sourceFuel: "petrol" as const, combustionFuel: null, crspKes: 2_000_000, sourceYears: [2019], hasDifferentValues: false,
    searchAliases: ["TOYOTA FIELDER"], sameCodeAlternatives: 1,
  };
  const hybrid = { ...car, id: "2", model: "AQUA", chassisCode: "DAA-NHP10", lookupCode: "NHP10", sourceFuel: "hybrid" as const, searchAliases: [] };

  it("finds a car by chassis code with or without its prefix, or by make and model", () => {
    for (const query of ["NZE161G", "DBA-NZE161G", "dba-nze161g", "toyota fielder"])
      assert.equal(searchVehicles([car, hybrid], query)[0]?.id, "1", query);
    assert.equal(searchVehicles([car, hybrid], "lorry").length, 0);
  });

  it("never guesses the fuel of a hybrid that has none recorded", () => {
    assert.equal(calculatorFuel(hybrid), "");
    assert.equal(calculatorFuel({ ...hybrid, combustionFuel: "diesel" }), "hybrid-diesel");
    assert.equal(calculatorFuel(car), "petrol");
  });
});
