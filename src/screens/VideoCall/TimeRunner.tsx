import moment from 'moment';
import React, { useEffect, useRef, useState } from 'react'
import { Text } from 'react-native';

const TimeRunner = ({containerStyle = {}}) => {
    const [time, setTime] = useState(0);
    const timerRef = useRef(time);

    useEffect(() => {
        const timerId = setInterval(() => {
            timerRef.current += 1;
            setTime(timerRef.current);
        }, 1000);
        return () => {
            clearInterval(timerId);
        };
    }, []);

    return (
        <Text
            style={{
                fontSize: 16,
                textAlignVertical: 'center',
                fontWeight: '400',
                color: '#222222',
                ...containerStyle
            }}>{moment(time * 1000).format('mm:ss')}</Text>
    )
}

export default React.memo(TimeRunner)