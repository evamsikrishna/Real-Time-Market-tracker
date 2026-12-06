package com.marketpulse.service;

import com.marketpulse.client.YahooFinanceClient;
import com.marketpulse.config.AssetProperties;
import com.marketpulse.config.PricingProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.math.RoundingMode;

import static org.junit.jupiter.api.Assertions.assertEquals;

@ExtendWith(MockitoExtension.class)
class PriceServiceTest {

    @Mock
    private YahooFinanceClient yahooFinanceClient;

    private AssetProperties assetProperties;
    private PricingProperties pricingProperties;
    private PriceService priceService;

    @BeforeEach
    void setUp() {
        assetProperties = new AssetProperties();
        pricingProperties = new PricingProperties();
        pricingProperties.setImportDutyPercent(0.0);
        pricingProperties.setGstPercent(0.0);

        priceService = new PriceService(yahooFinanceClient, assetProperties, pricingProperties);
    }

    @Test
    @DisplayName("Verify Gold per 10g INR calculation: gold 2000 USD/oz, USDINR 83")
    void testGoldInrCalculation() {
        double goldUsdOz = 2000.0;
        double usdInr = 83.0;

        BigDecimal expectedGold10g = BigDecimal.valueOf((2000.0 * 83.0 / 31.1035) * 10.0)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal actualGold10g = priceService.calculateGoldPer10gInr(goldUsdOz, usdInr);

        assertEquals(new BigDecimal("53370.20"), actualGold10g);
        assertEquals(expectedGold10g, actualGold10g);
    }

    @Test
    @DisplayName("Verify Silver per 1kg INR calculation: silver 25 USD/oz, USDINR 83")
    void testSilverInrCalculation() {
        double silverUsdOz = 25.0;
        double usdInr = 83.0;

        BigDecimal expectedSilver1kg = BigDecimal.valueOf((25.0 * 83.0 / 31.1035) * 1000.0)
                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal actualSilver1kg = priceService.calculateSilverPerKgInr(silverUsdOz, usdInr);

        assertEquals(new BigDecimal("66712.75"), actualSilver1kg);
        assertEquals(expectedSilver1kg, actualSilver1kg);
    }
}
