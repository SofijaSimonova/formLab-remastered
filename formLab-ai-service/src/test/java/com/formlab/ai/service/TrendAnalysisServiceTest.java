package com.formlab.ai.service;

import com.formlab.ai.dto.context.TrendDirection;
import com.formlab.ai.dto.input.StrengthProgressPoint;
import com.formlab.ai.dto.input.StrengthProgressRange;
import com.formlab.ai.dto.input.StrengthProgressResponse;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;

class TrendAnalysisServiceTest {

    private final TrendAnalysisService service =
            new TrendAnalysisService();

    @Test
    void largeSwingsEndingAtTheStartAreFluctuating() {
        assertThat(trendOf(100, 150, 60, 100))
                .isEqualTo(TrendDirection.FLUCTUATING);
    }

    @Test
    void slowSteadyProgressIsImproving() {
        assertThat(trendOf(100, 101.5, 103, 104.5))
                .isEqualTo(TrendDirection.IMPROVING);
    }

    @Test
    void slowSteadyDeclineIsDeclining() {
        assertThat(trendOf(104.5, 103, 101.5, 100))
                .isEqualTo(TrendDirection.DECLINING);
    }

    @Test
    void smallNoiseIsStable() {
        assertThat(trendOf(100, 100.5, 101))
                .isEqualTo(TrendDirection.STABLE);
    }

    @Test
    void significantRisesOnlyAreImproving() {
        assertThat(trendOf(100, 105, 110))
                .isEqualTo(TrendDirection.IMPROVING);
    }

    @Test
    void significantDropsOnlyAreDeclining() {
        assertThat(trendOf(110, 104, 100))
                .isEqualTo(TrendDirection.DECLINING);
    }

    @Test
    void benchPressWithOneDipIsFluctuating() {
        assertThat(trendOf(
                90, 105, 80, 105, 105, 110, 115,
                120, 120, 122.5, 125, 125, 125, 130
        )).isEqualTo(TrendDirection.FLUCTUATING);
    }

    @Test
    void zeroValueInTheMiddleDoesNotFail() {
        // 100 -> 0 is a real drop; the step starting from 0 is skipped
        // instead of dividing by zero.
        assertThat(trendOf(100, 0, 110))
                .isEqualTo(TrendDirection.DECLINING);
    }

    @Test
    void fewerThanTwoPointsIsInsufficientData() {
        assertThat(trendOf(100))
                .isEqualTo(TrendDirection.INSUFFICIENT_DATA);
        assertThat(trendOf())
                .isEqualTo(TrendDirection.INSUFFICIENT_DATA);
    }

    private TrendDirection trendOf(double... values) {
        List<StrengthProgressPoint> points = new ArrayList<>();
        OffsetDateTime date = OffsetDateTime.now().minusDays(values.length);

        for (double value : values) {
            date = date.plusDays(1);
            points.add(new StrengthProgressPoint(
                    date,
                    BigDecimal.valueOf(value)
            ));
        }

        StrengthProgressResponse response =
                new StrengthProgressResponse(
                        UUID.randomUUID(),
                        "Bench Press",
                        StrengthProgressRange.THREE_MONTHS,
                        points
                );

        return service.analyze(response)
                .getFirst()
                .direction();
    }
}
