import { useState } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CARE_TYPE_LABELS } from '@/constants/careLabels';

const weekdays = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getMaintenanceDateKey(transactionDate) {
  return typeof transactionDate === 'string'
    ? transactionDate.slice(0, 10)
    : getDateKey(new Date(transactionDate));
}

function MaintenanceCalendar({ vehicles, maintenanceRecords }) {
  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [isExpanded, setIsExpanded] = useState(false);

  const todayKey = getDateKey(new Date());
  const upcomingRecords = maintenanceRecords.filter(
    (record) => getMaintenanceDateKey(record.transaction_date) >= todayKey,
  );
  const eventsByDate = new Map();
  upcomingRecords.forEach((record) => {
    const dateKey = getMaintenanceDateKey(record.transaction_date);
    const recordsForDate = eventsByDate.get(dateKey) ?? [];
    eventsByDate.set(dateKey, [...recordsForDate, record]);
  });

  const year = visibleMonth.getFullYear();
  const month = visibleMonth.getMonth();
  const monthStartOffset = (new Date(year, month, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const fullCellCount = Math.ceil((monthStartOffset + daysInMonth) / 7) * 7;
  const cellCount = isExpanded ? fullCellCount : 21;
  const calendarDays = Array.from({ length: cellCount }, (_, index) => {
    const date = new Date(year, month, index - monthStartOffset + 1);
    return {
      date,
      dateKey: getDateKey(date),
      isCurrentMonth: date.getMonth() === month,
    };
  });

  function changeMonth(amount) {
    setVisibleMonth((currentMonth) => (
      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + amount, 1)
    ));
  }

  const monthLabel = new Intl.DateTimeFormat('tr-TR', {
    month: 'long',
    year: 'numeric',
  }).format(visibleMonth);

  return (
    <section className="dashboard-calendar-section" aria-labelledby="maintenance-calendar-title">
      <div className="dashboard-section-heading">
        <h2 id="maintenance-calendar-title">
          <CalendarDays aria-hidden="true" />
          Bakım takvimi
        </h2>
        <p>Yaklaşan bakım günlerini ve kayıtlarını görüntüle.</p>
      </div>

      <Card className="dashboard-calendar-card">
        <div className="calendar-toolbar">
          <h3>{monthLabel}</h3>
          <div className="calendar-month-controls">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Önceki ay"
              onClick={() => changeMonth(-1)}
            >
              <ChevronLeft aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Sonraki ay"
              onClick={() => changeMonth(1)}
            >
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="calendar-grid" role="grid" aria-label={`${monthLabel} bakım takvimi`}>
          {weekdays.map((weekday) => (
            <div className="calendar-weekday" role="columnheader" key={weekday}>
              {weekday}
            </div>
          ))}
          {calendarDays.map(({ date, dateKey, isCurrentMonth }) => {
            const dayRecords = eventsByDate.get(dateKey) ?? [];
            const dayLabel = new Intl.DateTimeFormat('tr-TR', {
              day: 'numeric',
              month: 'long',
            }).format(date);
            const vehicleNames = dayRecords.map((record) => {
              const vehicle = vehicles.find((item) => item.id === record.carID);
              return vehicle ? `${vehicle.brand} ${vehicle.model}` : 'Araç';
            });
            const accessibleLabel = dayRecords.length > 0
              ? `${dayLabel}: ${dayRecords.map((record, index) => (
                `${CARE_TYPE_LABELS[record.bakimTuru] || record.bakimTuru}, ${vehicleNames[index]}`
              )).join('; ')}`
              : dayLabel;

            return (
              <div
                className={`calendar-day-cell ${isCurrentMonth ? '' : 'calendar-day-outside'} ${
                  dateKey === todayKey ? 'calendar-day-today' : ''
                } ${dayRecords.length > 0 ? 'calendar-day-has-event' : ''}`}
                role="gridcell"
                aria-label={accessibleLabel}
                key={dateKey}
              >
                <span className="calendar-day-number">{date.getDate()}</span>
                <div className="calendar-day-events">
                  {dayRecords.slice(0, 2).map((record) => {
                    const vehicle = vehicles.find((item) => item.id === record.carID);
                    const maintenanceType =
                      CARE_TYPE_LABELS[record.bakimTuru] || record.bakimTuru;
                    return (
                      <span
                        className="calendar-event"
                        key={record.id}
                        title={`${maintenanceType} · ${vehicle ? `${vehicle.brand} ${vehicle.model}` : 'Araç'}`}
                      >
                        {maintenanceType}
                      </span>
                    );
                  })}
                  {dayRecords.length > 2 && (
                    <span className="calendar-event-more">+{dayRecords.length - 2} bakım</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {fullCellCount > 21 && (
          <Button
            type="button"
            variant="ghost"
            className="calendar-expand-button"
            onClick={() => setIsExpanded((expanded) => !expanded)}
            aria-expanded={isExpanded}
          >
            {isExpanded ? 'Takvimi daralt' : 'Tüm ayı göster'}
            <ChevronDown
              aria-hidden="true"
              className={isExpanded ? 'calendar-expand-icon calendar-expand-icon-open' : 'calendar-expand-icon'}
            />
          </Button>
        )}

        {upcomingRecords.length === 0 && (
          <p className="calendar-empty-message">Yaklaşan bakım kaydı bulunmuyor.</p>
        )}
      </Card>
    </section>
  );
}

export default MaintenanceCalendar;
