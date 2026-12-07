//! The daily pilots: what the game says of each day, kept and never lowered, the 7-day rolling
//! average, the ranges, the read API and a fetch from a local server.

use spacecorps_status::api::Api;
use spacecorps_status::sampler::daily_once;
use spacecorps_status::source;
use spacecorps_status::store::{DAY, Range, Store, rolling};
use std::io::{Read, Write};

/// A Monday, 00:00 UTC.
const D0: i64 = 1_796_515_200;

fn days(values: &[i64]) -> Vec<(i64, i64)> {
    values
        .iter()
        .enumerate()
        .map(|(i, n)| (D0 + i as i64 * DAY, *n))
        .collect()
}

#[test]
fn the_game_answer_parses() {
    let body = r#"{"generated":1796515200123,"today":1796688000,"first":1796515200,"days":[[1796515200,3],[1796601600,0],[1796688000,5]]}"#;
    assert_eq!(
        source::parse_daily(body).unwrap(),
        vec![(D0, 3), (D0 + DAY, 0), (D0 + 2 * DAY, 5)]
    );
    assert!(source::parse_daily(r#"{"servers":[]}"#).is_err());
    assert!(source::parse_daily("<html>").is_err());
}

#[test]
fn the_average_needs_seven_known_days_and_skips_today() {
    let d = days(&[7, 7, 7, 7, 7, 7, 14, 21]);
    let today = D0 + 7 * DAY;
    let out = rolling(&d, D0, today);
    assert_eq!(out.len(), 8);
    // the first six days have no full week behind them
    assert!(out[..6].iter().all(|p| p.2.is_none()));
    assert_eq!(out[6], (D0 + 6 * DAY, 14, Some(8.0)));
    // today is not over: its number, no average
    assert_eq!(out[7], (today, 21, None));
    // a missing day leaves the average out for the seven days that would count it
    let mut gap = days(&[1; 12]);
    gap.remove(3);
    let out = rolling(&gap, D0, D0 + 30 * DAY);
    let with: Vec<i64> = out
        .iter()
        .filter(|p| p.2.is_some())
        .map(|p| (p.0 - D0) / DAY)
        .collect();
    assert_eq!(with, vec![10, 11]);
}

#[test]
fn a_day_is_kept_and_never_lowered() {
    let mut s = Store::open_memory().unwrap();
    s.record_daily(&days(&[10, 20]), D0 + DAY).unwrap();
    // later in the day the count grows; an account deleted since takes one pilot off a past day
    s.record_daily(&days(&[9, 25]), D0 + DAY + 600).unwrap();
    // a later answer that no longer has the first day (the game keeps a year)
    s.record_daily(&[(D0 + DAY, 26)], D0 + DAY + 1200).unwrap();
    // a time that is not the start of a day is refused
    s.record_daily(&[(D0 + 5, 99)], D0 + DAY + 1200).unwrap();
    let d = s.daily(Range::All, D0 + DAY + 1300).unwrap();
    assert_eq!(d.since, Some(D0));
    assert_eq!(d.updated, Some(D0 + DAY + 1200));
    assert_eq!(d.days, vec![(D0, 10, None), (D0 + DAY, 26, None)]);
}

#[test]
fn ranges_cut_the_days_and_keep_the_week_before_for_the_average() {
    let mut s = Store::open_memory().unwrap();
    let all: Vec<i64> = (0..100).map(|i| 10 + i % 7).collect();
    s.record_daily(&days(&all), D0 + 99 * DAY).unwrap();
    let now = D0 + 99 * DAY + 3600;
    let month = s.daily(Range::Month, now).unwrap();
    assert_eq!(month.days.len(), 30);
    assert_eq!(month.from, D0 + 70 * DAY);
    assert_eq!(month.to, D0 + 99 * DAY);
    // the first day of the window has its average from the six days before it
    assert_eq!(month.days[0].2, Some(13.0));
    assert_eq!(month.days.last().unwrap().2, None);
    assert_eq!(s.daily(Range::Week, now).unwrap().days.len(), 7);
    assert_eq!(s.daily(Range::Day, now).unwrap().days.len(), 7);
    assert_eq!(s.daily(Range::Year, now).unwrap().days.len(), 100);
    assert_eq!(s.daily(Range::All, now).unwrap().from, D0);
}

#[test]
fn the_route_answers_and_refuses() {
    let mut s = Store::open_memory().unwrap();
    s.record_daily(&days(&[4, 5]), D0 + DAY).unwrap();
    let api = Api::default();
    let r = api.respond(&s, "GET", "/api/status/daily?range=all", D0 + DAY + 60);
    assert_eq!(r.status, 200);
    let v: serde_json::Value = serde_json::from_slice(&r.body).unwrap();
    assert_eq!(v["range"], "all");
    assert_eq!(
        v["days"],
        serde_json::json!([[D0, 4, null], [D0 + DAY, 5, null]])
    );
    assert_eq!(api.respond(&s, "GET", "/api/status/daily", D0).status, 200);
    assert_eq!(
        api.respond(&s, "GET", "/api/status/daily?range=decade", D0)
            .status,
        400
    );
    assert_eq!(api.respond(&s, "POST", "/api/status/daily", D0).status, 405);
    // an empty store answers an empty list, not an error
    let empty = Store::open_memory().unwrap();
    let r = Api::default().respond(&empty, "GET", "/api/status/daily?range=month", D0);
    let v: serde_json::Value = serde_json::from_slice(&r.body).unwrap();
    assert_eq!(v["days"], serde_json::json!([]));
    assert!(v["since"].is_null());
}

#[test]
fn a_fetch_from_a_local_server_is_recorded_and_a_missing_route_changes_nothing() {
    let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let url = format!(
        "http://{}/api/servers/daily",
        listener.local_addr().unwrap()
    );
    let body = format!(r#"{{"days":[[{D0},12],[{},13]]}}"#, D0 + DAY);
    let server = std::thread::spawn(move || {
        for (i, stream) in listener.incoming().take(2).enumerate() {
            let mut stream = stream.unwrap();
            let mut buf = [0u8; 2048];
            let _ = stream.read(&mut buf);
            let reply = if i == 0 {
                format!(
                    "HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
                    body.len()
                )
            } else {
                "HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n"
                    .to_string()
            };
            stream.write_all(reply.as_bytes()).unwrap();
        }
    });
    let mut s = Store::open_memory().unwrap();
    let agent = source::agent();
    let line = daily_once(&mut s, &agent, &url, D0 + DAY);
    assert!(line.contains("2 days"), "{line}");
    let line = daily_once(&mut s, &agent, &url, D0 + DAY + 600);
    assert!(line.contains("unreadable"), "{line}");
    server.join().unwrap();
    let d = s.daily(Range::All, D0 + DAY + 700).unwrap();
    assert_eq!(d.days, vec![(D0, 12, None), (D0 + DAY, 13, None)]);
    assert_eq!(d.updated, Some(D0 + DAY));
}
