# Western Engineering RAV Capacity Calculator — V3

Responsive static website with two calculator modes and the two original RAV photographs supplied by Western Engineering.

## Calculator modes

1. **Find my RAV size:** customer enters required capacity, bulk density, RPM and pocket filling efficiency. The calculator recommends the smallest listed model whose estimated capacity meets the requirement.
2. **Calculate my RAV output:** customer selects one of the eight RAV models and enters bulk density, RPM and efficiency. The calculator estimates its mass and volumetric output.

## Calculation

The supplied displacement values are treated as the 100% pocket-filling baseline.

`Estimated capacity (kg/hr) = displacement (m³/rev) × RPM × 60 × bulk density (kg/m³) × (filling efficiency / 100)`

Efficiency defaults to 60% and is adjustable from 1% to 100%. The same entered RPM is used across all candidate models in capacity-selection mode. In model mode, the selected model's displacement is used.

## Reference data

| RAV | Displacement (m³/rev) | Reference RPM | Supplied 100% capacity (m³/hr) |
|---|---:|---:|---:|
| 100 NB | 0.00074 | 24 | 1.06 |
| 150 NB | 0.0028 | 22 | 3.6 |
| 200 NB | 0.0056 | 22 | 7.3 |
| 250 NB | 0.011 | 22 | 14.5 |
| 300 NB | 0.021 | 22 | 27.7 |
| 350 NB | 0.031 | 20 | 36 |
| 400 NB | 0.038 | 18 | 41 |
| 500 NB | 0.094 | 18 | 101 |

The reference chart displays the supplied values. Calculator estimates are recalculated from displacement using the customer's entered RPM and efficiency.

## Before publishing

1. Open `script.js` and replace `91XXXXXXXXXX` in `WHATSAPP_NUMBER` with the company's WhatsApp number, digits only, including country code.
2. Verify displacement data and establish approved RPM limits for each model.
3. Confirm material behaviour, pressure conditions, rotor configuration and actual performance with engineering before final selection.

## Deployment

This is a static website; no build command or package installation is required.

1. Create or open the GitHub repository `western-rav-calculator`.
2. Upload all project files and the complete `assets` folder, preserving its structure.
3. In Vercel, import the GitHub repository.
4. Select **Other** as the framework preset.
5. Leave build and install commands blank. Use `.` as the output directory if requested.
6. Deploy and test both calculator modes on a mobile phone and desktop browser.

## Engineering disclaimer

This tool provides preliminary estimates only. It is not a certified design, guarantee of throughput, or confirmation that a particular RPM is permissible. Final RAV selection must be reviewed by Western Engineering.
