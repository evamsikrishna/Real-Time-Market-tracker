package com.marketpulse.service.market;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.time.ZoneId;
import java.time.ZonedDateTime;

public final class MarketHoursHelper {

    public static final ZoneId IST_ZONE = ZoneId.of("Asia/Kolkata");
    public static final LocalTime NSE_OPEN = LocalTime.of(9, 15);
    public static final LocalTime NSE_CLOSE = LocalTime.of(15, 30);

    private MarketHoursHelper() {
    }

    public static boolean isIndianStockMarketOpen() {
        ZonedDateTime nowIst = ZonedDateTime.now(IST_ZONE);
        DayOfWeek day = nowIst.getDayOfWeek();

        if (day == DayOfWeek.SATURDAY || day == DayOfWeek.SUNDAY) {
            return false;
        }

        LocalTime time = nowIst.toLocalTime();
        return !time.isBefore(NSE_OPEN) && !time.isAfter(NSE_CLOSE);
    }

    public static String getOverallMarketState() {
        return isIndianStockMarketOpen() ? "OPEN" : "CLOSED";
    }
}
