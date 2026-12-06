package com.marketpulse.client;

import com.marketpulse.model.AssetQuote;
import com.marketpulse.model.PricePoint;

import java.util.List;

public interface YahooFinanceClient {

    AssetQuote getQuote(String symbol);

    List<PricePoint> getHistory(String symbol, String range, String interval);
}
