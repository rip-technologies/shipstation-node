import { expect, it } from "bun:test";

import {
	type RatesInformation,
	type ShipStationAPIError,
	ShipStationRatesError,
} from "../src";

it("keeps the rate response and puts its diagnostics in the message", () => {
	const postalError: ShipStationAPIError = {
		detail_code: "invalid_postal_code",
		error_code: "invalid_address",
		error_source: "shipengine",
		error_type: "business_rules",
		field_name: "ship_to",
		message: "Invalid postal_code.",
	};
	const rateResponse = {
		errors: [
			postalError,
			{
				error_code: "invalid_field_value",
				error_source: "carrier",
				error_type: "validation",
				field_name: "ship_to.postal_code",
				field_value: "SW1A 1AA",
				message: "Postcode not found",
			},
		],
		invalid_rates: [
			{
				carrier_code: "ups",
				error_messages: ["Package exceeds the maximum length"],
				service_code: "ups_ground",
			},
		],
		rate_request_id: "se-1",
		rates: [],
		status: "error",
	} as unknown as RatesInformation;

	const error = new ShipStationRatesError(rateResponse);

	expect(error.rateResponse).toBe(rateResponse);
	expect(JSON.parse(error.message)).toEqual({
		errors: [
			postalError,
			{
				error_code: "invalid_field_value",
				error_source: "carrier",
				error_type: "validation",
				field_name: "ship_to.postal_code",
				message: "Postcode not found",
			},
		],
		invalid_rates: [
			{
				carrier_code: "ups",
				error_messages: ["Package exceeds the maximum length"],
				service_code: "ups_ground",
			},
		],
		rate_request_id: "se-1",
		rates: [],
		status: "error",
	});
});
