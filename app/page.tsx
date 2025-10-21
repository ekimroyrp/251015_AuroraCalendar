"use client";







import { useEffect, useMemo, useRef, useState } from "react";



import type { MouseEvent as ReactMouseEvent, SVGProps } from "react";



import {



  addDays,



  addMinutes,



  differenceInMinutes,



  format,



  isSameDay,



  isWithinInterval,



  parseISO,



  set,



  startOfWeek



} from "date-fns";



import styles from "./page.module.css";







type CalendarEvent = {



  id: string;



  title: string;



  description?: string;



  start: string;



  end: string;



  color: string;



};







const HOURS = Array.from({ length: 13 }, (_, index) => index + 7); // 7 AM - 7 PM



const HOUR_HEIGHT = 64;



const palette = [



  "#6366f1",



  "#0ea5e9",



  "#22c55e",



  "#f97316",



  "#ec4899",



  "#a855f7"



];







const TrashIcon = (props: SVGProps<SVGSVGElement>) => (



  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} {...props}>



    <path



      d="M9.5 3.5h5l.9 1H20v2H4V4.5h4.6l.9-1z"



      strokeLinejoin="round"



      strokeLinecap="round"



    />



    <path



      d="M6.5 7h11l-.7 11.2A2.2 2.2 0 0 1 14.6 20H9.4a2.2 2.2 0 0 1-2.2-1.8L6.5 7z"



      strokeLinecap="round"



      strokeLinejoin="round"



    />



    <path d="M10.5 10.5v6M13.5 10.5v6" strokeLinecap="round" strokeLinejoin="round" />



  </svg>



);







const prepareSampleEvents = (weekStart: Date): CalendarEvent[] => {



  const monday = weekStart;



  const wednesday = addDays(weekStart, 2);



  const friday = addDays(weekStart, 4);







  return [



    {



      id: crypto.randomUUID(),



      title: "Product Sync",



      description: "Roadmap alignment and priorities.",



      start: set(monday, { hours: 10, minutes: 0, seconds: 0, milliseconds: 0 }).toISOString(),



      end: set(monday, { hours: 11, minutes: 30, seconds: 0, milliseconds: 0 }).toISOString(),



      color: palette[0]



    },



    {



      id: crypto.randomUUID(),



      title: "Design Review",



      description: "Polish the upcoming feature release.",



      start: set(wednesday, { hours: 14, minutes: 0, seconds: 0, milliseconds: 0 }).toISOString(),



      end: set(wednesday, { hours: 15, minutes: 15, seconds: 0, milliseconds: 0 }).toISOString(),



      color: palette[1]



    },



    {



      id: crypto.randomUUID(),



      title: "Wellness Hour",



      description: "Yoga, meditation & reset.",



      start: set(friday, { hours: 8, minutes: 30, seconds: 0, milliseconds: 0 }).toISOString(),



      end: set(friday, { hours: 9, minutes: 30, seconds: 0, milliseconds: 0 }).toISOString(),



      color: palette[4]



    }



  ];



};







export default function Page() {



  const weekStart = useMemo(



    () =>



      startOfWeek(new Date(), {



        weekStartsOn: 1



      }),



    []



  );







  const [events, setEvents] = useState<CalendarEvent[]>(() => prepareSampleEvents(weekStart));



  const [title, setTitle] = useState("");



  const [description, setDescription] = useState("");



  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));



  const [startTime, setStartTime] = useState("09:00");



  const [endTime, setEndTime] = useState("10:00");



  const [color, setColor] = useState(palette[0]);



  const [error, setError] = useState<string | null>(null);



  const [activeEvent, setActiveEvent] = useState<CalendarEvent | null>(null);



  const [popoverPosition, setPopoverPosition] = useState<{ x: number; y: number } | null>(null);



  const [dragState, setDragState] = useState<{



    eventId: string;



    offsetY: number;



    duration: number;



    hasMoved: boolean;



    initialDayKey: string;



    initialOffsetMinutes: number;



  } | null>(null);



  const [dragPreview, setDragPreview] = useState<{



    id: string;



    start: string;



    end: string;



    dayKey: string;



  } | null>(null);







  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, index) => addDays(weekStart, index)), [weekStart]);



  const dayLookup = useMemo(



    () =>



      weekDays.reduce<Record<string, Date>>((accumulator, day) => {



        accumulator[format(day, "yyyy-MM-dd")] = day;



        return accumulator;



      }, {}),



    [weekDays]



  );







  const upcomingEvents = useMemo(



    () =>



      [...events]



        .sort((a, b) => parseISO(a.start).getTime() - parseISO(b.start).getTime())



        .slice(0, 6),



    [events]



  );







  const handleSubmit: React.FormEventHandler<HTMLFormElement> = (event) => {



    event.preventDefault();



    setError(null);







    if (!title.trim()) {



      setError("Give your event a name \u2728");



      return;



    }







    const baseDate = parseISO(`${date}T00:00:00`);

    const startDate = set(baseDate, {



      hours: Number(startTime.split(":")[0]),



      minutes: Number(startTime.split(":")[1]),



      seconds: 0,



      milliseconds: 0



    });







    const endDate = set(baseDate, {



      hours: Number(endTime.split(":")[0]),



      minutes: Number(endTime.split(":")[1]),



      seconds: 0,



      milliseconds: 0



    });







    if (endDate <= startDate) {



      setError("Wrap time must be after start time.");



      return;



    }







    const newEvent: CalendarEvent = {



      id: crypto.randomUUID(),



      title: title.trim(),



      description: description.trim() || undefined,



      start: startDate.toISOString(),



      end: endDate.toISOString(),



      color



    };







    setEvents((prev) => [newEvent, ...prev]);



    setTitle("");



    setDescription("");



    setStartTime("09:00");



    setEndTime("10:00");



  };







  const handleEventMouseDown = (mouseEvent: ReactMouseEvent, calendarEvent: CalendarEvent) => {



    if (mouseEvent.button !== 0) {



      return;



    }







    mouseEvent.stopPropagation();







    const boundingRect = (mouseEvent.currentTarget as HTMLElement).getBoundingClientRect();



    const offsetY = mouseEvent.clientY - boundingRect.top;



    const startDate = parseISO(calendarEvent.start);



    const endDate = parseISO(calendarEvent.end);



    const duration = Math.max(15, differenceInMinutes(endDate, startDate));



    const dayKey = format(startDate, "yyyy-MM-dd");



    const referenceDay = dayLookup[dayKey] ?? startDate;



    const baseDayStart = set(referenceDay, {



      hours: HOURS[0],



      minutes: 0,



      seconds: 0,



      milliseconds: 0



    });



    const initialOffsetMinutes = Math.max(0, differenceInMinutes(startDate, baseDayStart));







    const nextDragState = {



      eventId: calendarEvent.id,



      offsetY,



      duration,



      hasMoved: false,



      initialDayKey: dayKey,



      initialOffsetMinutes



    };







    const nextPreview = {



      id: calendarEvent.id,



      start: calendarEvent.start,



      end: calendarEvent.end,



      dayKey



    };







    document.body.style.userSelect = "none";



    skipClickRef.current = false;



    closePopover();







    dragStateRef.current = nextDragState;



    dragPreviewRef.current = nextPreview;







    setDragState(nextDragState);



    setDragPreview(nextPreview);



  };







  const closePopover = () => {



    setActiveEvent(null);



    setPopoverPosition(null);



  };







  const handleDeleteEvent = (eventId: string) => {



    setEvents((previous) => previous.filter((eventItem) => eventItem.id !== eventId));



    if (activeEvent?.id === eventId) {



      closePopover();



    }



  };







  const dayColumnRefs = useRef<Map<string, HTMLDivElement>>(new Map());



  const dragStateRef = useRef(dragState);



  const dragPreviewRef = useRef(dragPreview);



  const skipClickRef = useRef(false);



  const totalMinutes = HOURS.length * 60;







  useEffect(() => {



    dragStateRef.current = dragState;



  }, [dragState]);







  useEffect(() => {



    dragPreviewRef.current = dragPreview;



  }, [dragPreview]);







  useEffect(() => {



    const handlePointerMove = (event: MouseEvent) => {



      const currentDrag = dragStateRef.current;



      if (!currentDrag) {



        return;



      }







      const columns = Array.from(dayColumnRefs.current.entries());







      if (columns.length === 0) {



        return;



      }







      const { clientX, clientY } = event;







      let targetEntry: [string, HTMLDivElement] | undefined;







      for (const entry of columns) {



        const [, element] = entry;



        const rect = element.getBoundingClientRect();



        if (clientX >= rect.left && clientX <= rect.right) {



          targetEntry = entry;



          break;



        }



      }







      if (!targetEntry) {



        let closestEntry = columns[0];



        let closestDistance = Number.POSITIVE_INFINITY;







        for (const entry of columns) {



          const [, element] = entry;



          const rect = element.getBoundingClientRect();



          let distance = 0;







          if (clientX < rect.left) {



            distance = rect.left - clientX;



          } else if (clientX > rect.right) {



            distance = clientX - rect.right;



          }







          if (distance < closestDistance) {



            closestDistance = distance;



            closestEntry = entry;



          }



        }







        targetEntry = closestEntry;



      }







      const [dayKey, element] = targetEntry;



      const day = dayLookup[dayKey];







      if (!day) {



        return;



      }







      const rect = element.getBoundingClientRect();



      const pixelsPerMinute = rect.height / totalMinutes;



      const relativeY = clientY - rect.top - currentDrag.offsetY;



      const minuteOffset = Math.max(



        0,



        Math.min(relativeY / pixelsPerMinute, totalMinutes - currentDrag.duration)



      );



      let snappedMinuteOffset = Math.round(minuteOffset);



      snappedMinuteOffset = Math.max(



        0,



        Math.min(snappedMinuteOffset, totalMinutes - currentDrag.duration)



      );







      const dayStart = set(day, {



        hours: HOURS[0],



        minutes: 0,



        seconds: 0,



        milliseconds: 0



      });







      const newStart = addMinutes(dayStart, snappedMinuteOffset);



      const newEnd = addMinutes(newStart, currentDrag.duration);



      const newStartISO = newStart.toISOString();



      const newEndISO = newEnd.toISOString();



      const previewChanged =



        !dragPreviewRef.current ||



        dragPreviewRef.current.start !== newStartISO ||



        dragPreviewRef.current.end !== newEndISO ||



        dragPreviewRef.current.dayKey !== dayKey;







      if (previewChanged) {



        const nextPreview = {



          id: currentDrag.eventId,



          start: newStartISO,



          end: newEndISO,



          dayKey



        };



        setDragPreview(nextPreview);



        dragPreviewRef.current = nextPreview;



      }







      const movedBeyondInitial =



        dayKey !== currentDrag.initialDayKey ||



        Math.abs(snappedMinuteOffset - currentDrag.initialOffsetMinutes) >= 1;







      if (movedBeyondInitial && !currentDrag.hasMoved) {



        setDragState((previous) =>



          previous



            ? {



                ...previous,



                hasMoved: true



              }



            : previous



        );



        dragStateRef.current = {



          ...currentDrag,



          hasMoved: true



        };



      }



    };







    const handlePointerUp = () => {



      const currentDrag = dragStateRef.current;



      if (!currentDrag) {



        return;



      }







      document.body.style.userSelect = "";







      const preview = dragPreviewRef.current;







      if (preview && currentDrag.hasMoved) {



        setEvents((previousEvents) =>



          previousEvents.map((calendarEvent) =>



            calendarEvent.id === preview.id



              ? {



                  ...calendarEvent,



                  start: preview.start,



                  end: preview.end



                }



              : calendarEvent



          )



        );



        skipClickRef.current = true;



      }







      setDragState(null);



      setDragPreview(null);



      dragStateRef.current = null;



      dragPreviewRef.current = null;



    };







    window.addEventListener("mousemove", handlePointerMove);



    window.addEventListener("mouseup", handlePointerUp);







    return () => {



      window.removeEventListener("mousemove", handlePointerMove);



      window.removeEventListener("mouseup", handlePointerUp);



    };



  }, [dayLookup, setEvents, totalMinutes]);







  useEffect(() => {



    const handleEscape = (event: KeyboardEvent) => {



      if (event.key === "Escape") {



        closePopover();



      }



    };







    window.addEventListener("keydown", handleEscape);



    return () => window.removeEventListener("keydown", handleEscape);



  }, []);







  const handleEventClick = (mouseEvent: ReactMouseEvent, calendarEvent: CalendarEvent) => {



    if (skipClickRef.current || dragStateRef.current) {



      skipClickRef.current = false;



      return;



    }







    mouseEvent.stopPropagation();







    if (typeof window === "undefined") {



      setActiveEvent(calendarEvent);



      setPopoverPosition({ x: 0, y: 0 });



      return;



    }







    const { clientX, clientY } = mouseEvent;



    const viewportPadding = 16;



    const popoverWidth = 300;



    const popoverHeight = 220;



    const viewportWidth = window.innerWidth;



    const viewportHeight = window.innerHeight;







    let x = clientX + 18;



    let y = clientY + 18;







    if (x + popoverWidth > viewportWidth - viewportPadding) {



      x = clientX - popoverWidth - 18;



    }







    if (x < viewportPadding) {



      x = viewportPadding;



    }







    if (y + popoverHeight > viewportHeight - viewportPadding) {



      y = clientY - popoverHeight - 18;



    }







    if (y < viewportPadding) {



      y = viewportPadding;



    }







    setActiveEvent(calendarEvent);



    setPopoverPosition({ x, y });



  };







  return (



    <main className={styles.wrapper} onClick={closePopover}>



      <header className={styles.hero}>



        <div>



          <p className={styles.tag}>Aurora Calendar</p>



          <h1>This Week, at a Glance</h1>



          <p className={styles.subtitle}>



            Plan, create, and celebrate every moment. Effortless scheduling wrapped in a luminous experience.



          </p>



        </div>



        <div className={styles.heroCard}>



          <p>



            {events.length} {events.length === 1 ? "plan" : "plans"} ready to go.



          </p>



        </div>



      </header>







      <section className={styles.layout}>



        <aside className={styles.sidebar}>



          <form className={styles.eventForm} onSubmit={handleSubmit}>



            <h2>Create a new event</h2>



            <div className={styles.formGrid}>



              <label>



                Title



                <input



                  value={title}



                  onChange={(event) => setTitle(event.target.value)}



                  placeholder="Coffee with Maya"



                  required



                />



              </label>



              <label>



                Date



                <input value={date} onChange={(event) => setDate(event.target.value)} type="date" />



              </label>



              <label>



                Starts



                <input value={startTime} onChange={(event) => setStartTime(event.target.value)} type="time" />



              </label>



              <label>



                Ends



                <input value={endTime} onChange={(event) => setEndTime(event.target.value)} type="time" />



              </label>



            </div>



            <label>



              Details



              <textarea



                value={description}



                onChange={(event) => setDescription(event.target.value)}



                placeholder="Add context or a link…"



                rows={3}



              />



            </label>



            <div className={styles.colorPicker}>



              <div>



                {palette.map((swatch) => (



                  <button



                    key={swatch}



                    type="button"



                    onClick={() => setColor(swatch)}



                    className={styles.colorSwatch}



                    style={{



                      background: swatch,



                      outlineColor: swatch,



                      boxShadow: swatch === color ? `0 0 0 3px ${swatch}30` : "none"



                    }}



                    aria-label={`Use ${swatch}`}



                  >



                    {color === swatch ? "\u2713" : ""}



                  </button>



                ))}



              </div>



            </div>



            {error && <p className={styles.error}>{error}</p>}



            <button className={styles.submit} type="submit">



              Save event



            </button>



          </form>







          <div className={styles.upcoming}>



            <div className={styles.upcomingHeader}>



              <h2>Upcoming highlights</h2>



            </div>



            <div className={styles.upcomingList}>



              {upcomingEvents.map((eventItem) => {



                const startDate = parseISO(eventItem.start);



                return (



                  <article key={eventItem.id} className={styles.upcomingCard}>



                    <div className={styles.upcomingMeta}>



                      <span>{format(startDate, "EEEE, MMM d")}</span>



                      <strong>{format(startDate, "h:mm a")}</strong>



                    </div>



                    <div>



                      <h3>{eventItem.title}</h3>



                      {eventItem.description ? <p>{eventItem.description}</p> : null}



                    </div>



                    <span



                      className={styles.upcomingAccent}



                      style={{ background: eventItem.color }}



                      aria-hidden



                    />



                  </article>



                );



              })}



              {upcomingEvents.length === 0 && (



                <p className={styles.emptyState}>No scheduled events yet. Your week is wide open!</p>



              )}



            </div>



          </div>



        </aside>







        <div className={styles.calendarShell}>



          <div className={styles.calendarHeaderRow}>



            <div className={styles.timeSpacer} />



            {weekDays.map((day) => (



              <div key={day.toISOString()} className={styles.dayHeader}>



                <span>{format(day, "EEE")}</span>



                <strong>{format(day, "MMM d")}</strong>



              </div>



            ))}



          </div>







          <div className={styles.calendarGrid}>



            <div className={styles.timeColumn}>



              {HOURS.map((hour) => (



                <div key={hour} className={styles.timeCell} style={{ height: HOUR_HEIGHT }}>



                  <span>{format(set(new Date(), { hours: hour, minutes: 0 }), "h a")}</span>



                </div>



              ))}



            </div>



            {weekDays.map((day) => {



              const dayKey = format(day, "yyyy-MM-dd");



              const dayEvents = events



                .filter((calendarEvent) => {



                  if (!dragPreview || dragPreview.id !== calendarEvent.id) {



                    return isSameDay(parseISO(calendarEvent.start), day);



                  }







                  if (dragPreview.dayKey === dayKey) {



                    return true;



                  }







                  return !dragState?.hasMoved && isSameDay(parseISO(calendarEvent.start), day);



                })



                .map((calendarEvent) => {



                  if (dragPreview && dragPreview.id === calendarEvent.id && dragPreview.dayKey === dayKey) {



                    return {



                      ...calendarEvent,



                      start: dragPreview.start,



                      end: dragPreview.end



                    };



                  }







                  return calendarEvent;



                });



              const isToday = isSameDay(day, new Date());



              const now = new Date();



              const dayStart = set(day, {



                hours: HOURS[0],



                minutes: 0,



                seconds: 0,



                milliseconds: 0



              });



              const dayEnd = set(day, {



                hours: HOURS[HOURS.length - 1] + 1,



                minutes: 0,



                seconds: 0,



                milliseconds: 0



              });







              const showIndicator = isToday && isWithinInterval(now, { start: dayStart, end: dayEnd });



              const indicatorOffset = differenceInMinutes(now, dayStart);







              return (



                <div



                  key={day.toISOString()}



                  className={styles.dayColumn}



                  ref={(element) => {



                    if (element) {



                      dayColumnRefs.current.set(dayKey, element);



                    } else {



                      dayColumnRefs.current.delete(dayKey);



                    }



                  }}



                >



                  <div className={styles.dayGrid} style={{ height: HOUR_HEIGHT * HOURS.length }}>



                    {HOURS.map((hour) => (



                      <div key={hour} className={styles.dayCell} />



                    ))}



                    {dayEvents.map((calendarEvent) => {



                      const eventStart = parseISO(calendarEvent.start);



                      const eventEnd = parseISO(calendarEvent.end);



                      const isDragging = dragState?.eventId === calendarEvent.id;



                      const showDraggingClass = isDragging && dragState?.hasMoved;



                      const minutesFromStart = Math.max(



                        0,



                        differenceInMinutes(eventStart, dayStart)



                      );



                      const duration = Math.max(



                        30,



                        differenceInMinutes(eventEnd, eventStart)



                      );







                      return (



                        <article



                          key={calendarEvent.id}



                          className={`${styles.calendarEvent} ${showDraggingClass ? styles.dragging : ""}`}



                          data-calendar-event



                          onMouseDown={(event) => handleEventMouseDown(event, calendarEvent)}



                          onClick={(event) => handleEventClick(event, calendarEvent)}



                          style={{



                            top: (minutesFromStart / 60) * HOUR_HEIGHT,



                            height: Math.max(46, (duration / 60) * HOUR_HEIGHT - 12),



                            background: calendarEvent.color



                          }}



                        >



                          <h3 className={styles.eventTitle}>{calendarEvent.title}</h3>



                        </article>



                      );



                    })}







                    {showIndicator ? (



                      <div



                        className={styles.currentTime}



                        style={{



                          top: (indicatorOffset / 60) * HOUR_HEIGHT



                        }}



                      >



                        <span />



                      </div>



                    ) : null}



                  </div>



                </div>



              );



            })}



          </div>



        </div>



      </section>



      {activeEvent && popoverPosition ? (



        <aside



          className={styles.popover}



          data-popover



          onClick={(event) => event.stopPropagation()}



          style={{ left: popoverPosition.x, top: popoverPosition.y }}



        >



          <div className={styles.popoverAccent} style={{ background: activeEvent.color }} />



          <div className={styles.popoverHeader}>



            <h3>{activeEvent.title}</h3>



            <div className={styles.popoverActions}>



              <button



                type="button"



                aria-label="Delete event"



                className={`${styles.popoverIconButton} ${styles.popoverDelete}`}



                onClick={(event) => {



                  event.stopPropagation();



                  handleDeleteEvent(activeEvent.id);



                }}



              >



                <TrashIcon aria-hidden="true" />



              </button>



              <button



                type="button"



                aria-label="Close event details"



                className={`${styles.popoverIconButton} ${styles.popoverClose}`}



                onClick={(event) => {



                  event.stopPropagation();



                  closePopover();



                }}



              >



                {"\u00d7"}



              </button>



            </div>



          </div>



          <p className={styles.popoverMeta}>



            {format(parseISO(activeEvent.start), "EEEE, MMM d")} {"\u00b7"} {format(parseISO(activeEvent.start), "h:mm a")} {"\u2013"} {format(parseISO(activeEvent.end), "h:mm a")}



          </p>



          {activeEvent.description ? <p className={styles.popoverDescription}>{activeEvent.description}</p> : null}



        </aside>



      ) : null}



    </main>



  );



}



