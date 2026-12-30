"use client";

import { ChangeEvent, useEffect, useState } from "react";

// Shape returned by GET /api/destinations.
type Destination = {
  id: number;
  name: string;
  country: string;
  region: string;
  costLevel: string;
  activities: string[];
  averageDailyBudget: number;
  annualVisitors: number;
};

export default function Home() {
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [filteredDestinations, setFilteredDestinations] = useState<
    Destination[]
  >([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    console.log("fetching destinations...");
    // Temporary: search still runs in the browser, so load everything at once.
    // Section 3 moves search and paging to the API.
    fetch("/api/destinations?pageSize=50").then((response) => {
      if (!response.ok) return;

      response.json().then((jsonResponse) => {
        setDestinations(jsonResponse.data);
        setFilteredDestinations(jsonResponse.data);
      });
    });
  }, []);

  const onChange = (e: ChangeEvent<HTMLInputElement>) => {
    const searchTerm = e.target.value;

    setSearchTerm(searchTerm);

    console.log("filtering destinations...");
    const filteredDestinations = destinations.filter((destination) => {
      return (
        destination.name.includes(searchTerm) ||
        destination.country.includes(searchTerm) ||
        destination.region.includes(searchTerm) ||
        destination.costLevel.includes(searchTerm) ||
        destination.activities.includes(searchTerm) ||
        String(destination.averageDailyBudget).includes(searchTerm)
      );
    });

    setFilteredDestinations(filteredDestinations);
  };

  const onClick = () => {
    console.log(destinations);
    setFilteredDestinations(destinations);
  };

  return (
    <main style={{ margin: "24px" }}>
      <h1>Project Expedition Destinations</h1>
      <br />
      <br />
      <div>
        <p>Search</p>
        <p>
          Searching for: <span>{searchTerm}</span>
        </p>
        <input style={{ border: "1px solid black" }} onChange={onChange} />
        <button onClick={onClick}>Reset Search</button>
      </div>
      <br />
      <br />
      <table>
        <thead>
          <th>Name</th>
          <th>Country</th>
          <th>Region</th>
          <th>Cost Level</th>
          <th>Activities</th>
          <th>Avg. Daily Budget</th>
          <th>Annual Visitors</th>
        </thead>
        <tbody>
          {filteredDestinations.map((destination) => {
            return (
              <tr key={destination.id}>
                <td>{destination.name}</td>
                <td>{destination.country}</td>
                <td>{destination.region}</td>
                <td>{destination.costLevel}</td>
                <td>
                  {destination.activities.map((a) => (
                    <div key={a}>{a}</div>
                  ))}
                </td>
                <td>{destination.averageDailyBudget}</td>
                <td>{destination.annualVisitors}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </main>
  );
}
