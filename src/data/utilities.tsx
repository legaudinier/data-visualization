// Need to have a single place for all the formatting that's duplicate everywhere

export const formatHourAmPm = (hour: number) =>  {
    const period = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    return `${hour12}${period}`;
}
