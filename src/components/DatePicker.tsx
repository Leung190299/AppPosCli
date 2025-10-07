
import { Icon } from '@ui-kitten/components';
import React, { useEffect, useRef, useState } from 'react';
import {
	Dimensions,
	Modal,
	ScrollView,
	StyleSheet,
	Text,
	TouchableOpacity,
	View
} from 'react-native';

type Props = {
	onDateChange: (date: Date) => void;
	title?: string;
	mode?: 'date' | 'time' | 'datetime';
	initialDate?: Date;
	placeholder?: string;
	label?: string;
	style?: any;
	disabled?: boolean;
	format?: string;
	minDate?: Date;
	maxDate?: Date;
};

const DatePicker = ({
	onDateChange,
	title = 'Chọn ngày',
	mode = 'date',
	initialDate,
	placeholder,
	label,
	style,
	disabled = false,
	format = 'DD-MM-YYYY',
	minDate,
	maxDate
}: Props) => {
	const [date, setDate] = useState(initialDate || new Date());
	const [show, setShow] = useState(false);
	const [tempDate, setTempDate] = useState(initialDate || new Date());

	// Refs for ScrollViews to enable auto-scrolling
	const dayScrollRef = useRef<ScrollView>(null);
	const monthScrollRef = useRef<ScrollView>(null);
	const yearScrollRef = useRef<ScrollView>(null);

	const showDatePicker = () => {
		if (!disabled) {
			setTempDate(date);
			setShow(true);
		}
	};

	// Auto-scroll to selected values when modal opens
	useEffect(() => {
		if (show) {
			// Small delay to ensure modal is fully rendered
			setTimeout(() => {
				scrollToSelectedValues();
			}, 100);
		}
	}, [show]);

	const scrollToSelectedValues = () => {
		const itemWidth = 76; // Width of each picker item including margins (70 + 3*2)
		const containerWidth = Dimensions.get('window').width * 0.9 - 40; // Modal width minus padding
		const sectionWidth = containerWidth; // Each section takes full width
		const offsetToCenter = sectionWidth / 2 - 35; // Center the selected item

		// Scroll to selected day
		const selectedDay = tempDate.getDate();
		const dayIndex = selectedDay - 1;
		const dayOffset = Math.max(0, dayIndex * itemWidth - offsetToCenter);
		dayScrollRef.current?.scrollTo({
			x: dayOffset,
			animated: true
		});

		// Scroll to selected month
		const selectedMonth = tempDate.getMonth();
		const monthOffset = Math.max(0, selectedMonth * itemWidth - offsetToCenter);
		monthScrollRef.current?.scrollTo({
			x: monthOffset,
			animated: true
		});

		// Scroll to selected year
		const years = generateYears();
		const selectedYear = tempDate.getFullYear();
		const yearIndex = years.indexOf(selectedYear);
		if (yearIndex !== -1) {
			const yearOffset = Math.max(0, yearIndex * itemWidth - offsetToCenter);
			yearScrollRef.current?.scrollTo({
				x: yearOffset,
				animated: true
			});
		}
	}; const hideDatePicker = () => {
		setShow(false);
	};

	const confirmDate = () => {
		setDate(tempDate);
		onDateChange(tempDate);
		setShow(false);
	};

	const formatDate = (date: Date): string => {
		const day = date.getDate().toString().padStart(2, '0');
		const month = (date.getMonth() + 1).toString().padStart(2, '0');
		const year = date.getFullYear();
		const hours = date.getHours().toString().padStart(2, '0');
		const minutes = date.getMinutes().toString().padStart(2, '0');

		switch (format) {
			case 'DD/MM/YYYY':
				return `${day}/${month}/${year}`;
			case 'MM/DD/YYYY':
				return `${month}/${day}/${year}`;
			case 'YYYY-MM-DD':
				return `${year}-${month}-${day}`;
			case 'DD-MM-YYYY HH:mm':
				return `${day}-${month}-${year} ${hours}:${minutes}`;
			default:
				return `${day}-${month}-${year}`;
		}
	};

	const displayValue = initialDate || date ? formatDate(date) : '';

	const generateYears = () => {
		const currentYear = new Date().getFullYear();
		const startYear = minDate ? minDate.getFullYear() : currentYear - 100;
		const endYear = maxDate ? maxDate.getFullYear() : currentYear + 10;
		const years = [];
		for (let year = startYear; year <= endYear; year++) {
			years.push(year);
		}
		return years;
	};

	const generateMonths = () => {
		const months = [
			'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4',
			'Tháng 5', 'Tháng 6', 'Tháng 7', 'Tháng 8',
			'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
		];
		return months.map((month, index) => ({ label: month, value: index }));
	};

	const generateDays = (year: number, month: number) => {
		const daysInMonth = new Date(year, month + 1, 0).getDate();
		const days = [];
		for (let day = 1; day <= daysInMonth; day++) {
			days.push(day);
		}
		return days;
	};

	const updateTempDate = (field: 'year' | 'month' | 'day', value: number) => {
		const newDate = new Date(tempDate);
		switch (field) {
			case 'year':
				newDate.setFullYear(value);
				break;
			case 'month':
				newDate.setMonth(value);
				break;
			case 'day':
				newDate.setDate(value);
				break;
		}
		setTempDate(newDate);
	};

	const renderDatePicker = () => {
		const years = generateYears();
		const months = generateMonths();
		const days = generateDays(tempDate.getFullYear(), tempDate.getMonth());

		return (
			<Modal
				visible={show}
				transparent={true}
				animationType="slide"
				onRequestClose={hideDatePicker}
			>
				<View style={styles.modalOverlay}>
					<View style={styles.modalContent}>
						<View style={styles.modalHeader}>
							<TouchableOpacity onPress={hideDatePicker}>
								<Text style={styles.cancelButton}>Hủy</Text>
							</TouchableOpacity>
							<Text style={styles.modalTitle}>{title}</Text>
							<TouchableOpacity onPress={confirmDate}>
								<Text style={styles.confirmButton}>Xác nhận</Text>
							</TouchableOpacity>
						</View>

						<View style={styles.pickerContainer}>
							{/* Day Picker */}
							<View style={styles.pickerSection}>
								<Text style={styles.columnHeader}>Ngày</Text>
								<ScrollView
									ref={dayScrollRef}
									style={styles.horizontalScrollPicker}
									horizontal={true}
									showsHorizontalScrollIndicator={false}
									contentContainerStyle={styles.horizontalScrollContent}
								>
									{days.map(day => (
										<TouchableOpacity
											key={day}
											style={[
												styles.horizontalPickerItem,
												tempDate.getDate() === day && styles.selectedItem
											]}
											onPress={() => updateTempDate('day', day)}
										>
											<Text style={[
												styles.pickerText,
												tempDate.getDate() === day && styles.selectedText
											]}>
												{day.toString().padStart(2, '0')}
											</Text>
										</TouchableOpacity>
									))}
								</ScrollView>
							</View>

							{/* Month Picker */}
							<View style={styles.pickerSection}>
								<Text style={styles.columnHeader}>Tháng</Text>
								<ScrollView
									ref={monthScrollRef}
									style={styles.horizontalScrollPicker}
									horizontal={true}
									showsHorizontalScrollIndicator={false}
									contentContainerStyle={styles.horizontalScrollContent}
								>
									{months.map(month => (
										<TouchableOpacity
											key={month.value}
											style={[
												styles.horizontalPickerItem,
												tempDate.getMonth() === month.value && styles.selectedItem
											]}
											onPress={() => updateTempDate('month', month.value)}
										>
											<Text style={[
												styles.pickerText,
												tempDate.getMonth() === month.value && styles.selectedText
											]}>
												{month.label}
											</Text>
										</TouchableOpacity>
									))}
								</ScrollView>
							</View>

							{/* Year Picker */}
							<View style={styles.pickerSection}>
								<Text style={styles.columnHeader}>Năm</Text>
								<ScrollView
									ref={yearScrollRef}
									style={styles.horizontalScrollPicker}
									horizontal={true}
									showsHorizontalScrollIndicator={false}
									contentContainerStyle={styles.horizontalScrollContent}
								>
									{years.map(year => (
										<TouchableOpacity
											key={year}
											style={[
												styles.horizontalPickerItem,
												tempDate.getFullYear() === year && styles.selectedItem
											]}
											onPress={() => updateTempDate('year', year)}
										>
											<Text style={[
												styles.pickerText,
												tempDate.getFullYear() === year && styles.selectedText
											]}>
												{year}
											</Text>
										</TouchableOpacity>
									))}
								</ScrollView>
							</View>
						</View>
					</View>
				</View>
			</Modal>
		);
	};


	return (
		<View style={[styles.container, style]}>
			{label && (
				<Text style={styles.label}>{label}</Text>
			)}
			<TouchableOpacity
				style={[
					styles.inputContainer,
					disabled && styles.disabledContainer
				]}
				onPress={showDatePicker}
				disabled={disabled}
			>
				<Text style={[
					styles.inputText,
					!displayValue && styles.placeholderText,
					disabled && styles.disabledText
				]}>
					{displayValue || placeholder || 'Chọn ngày'}
				</Text>
				<Icon name="calendar" style={styles.icon} />
			</TouchableOpacity>
			{renderDatePicker()}
		</View>
	);
};

const styles = StyleSheet.create({
	container: {
		marginBottom: 16,
	},
	label: {
		fontSize: 14,
		fontWeight: '500',
		color: '#333',
		marginBottom: 8,
	},
	inputContainer: {
		flexDirection: 'row',
		alignItems: 'center',
		justifyContent: 'space-between',
		borderWidth: 1,
		borderColor: '#E0E0E0',
		borderRadius: 8,
		paddingHorizontal: 12,
		paddingVertical: 14,
		backgroundColor: '#FFFFFF',
		minHeight: 48,
	},
	disabledContainer: {
		backgroundColor: '#F5F5F5',
		borderColor: '#E0E0E0',
	},
	inputText: {
		fontSize: 16,
		color: '#333',
		flex: 1,
	},
	placeholderText: {
		color: '#999',
	},
	disabledText: {
		color: '#A0A0A0',
	},
	icon: {
		width: 20,
		height: 20,
		alignItems: 'center',
		justifyContent: 'center',
		tintColor: '#ED1F24',
	},
	disabledIcon: {
		opacity: 0.5,
	},
	iconText: {
		fontSize: 16,
		color: '#ED1F24',
	},
	modalOverlay: {
		flex: 1,
		backgroundColor: 'rgba(0, 0, 0, 0.5)',
		justifyContent: 'center',
		alignItems: 'center',
	},
	modalContent: {
		backgroundColor: '#FFFFFF',
		borderRadius: 12,
		padding: 20,
		width: Dimensions.get('window').width * 0.9,
		maxHeight: Dimensions.get('window').height * 0.6,
		shadowColor: '#000',
		shadowOffset: {
			width: 0,
			height: 2,
		},
		shadowOpacity: 0.25,
		shadowRadius: 3.84,
		elevation: 5,
	},
	modalHeader: {
		flexDirection: 'row',
		justifyContent: 'space-between',
		alignItems: 'center',
		paddingBottom: 20,
		borderBottomWidth: 1,
		borderBottomColor: '#E0E0E0',
		marginBottom: 20,
	},
	modalTitle: {
		fontSize: 18,
		fontWeight: '600',
		color: '#333',
	},
	cancelButton: {
		fontSize: 16,
		color: '#666',
		fontWeight: '500',
	},
	confirmButton: {
		fontSize: 16,
		color: '#ED1F24',
		fontWeight: '600',
	},
	pickerContainer: {
		flexDirection: 'column',
	},
	pickerSection: {
		marginBottom: 15,
	},
	columnHeader: {
		fontSize: 14,
		fontWeight: '600',
		color: '#333',
		textAlign: 'left',
		marginBottom: 8,
	},
	horizontalScrollPicker: {
		height: 50,
	},
	horizontalScrollContent: {
		alignItems: 'center',
		paddingHorizontal: 5,
	},
	horizontalPickerItem: {
		paddingVertical: 10,
		paddingHorizontal: 12,
		borderRadius: 8,
		marginHorizontal: 3,
		alignItems: 'center',
		justifyContent: 'center',
		minWidth: 70,
		height: 40,
		backgroundColor: '#F8F8F8',
		borderWidth: 1,
		borderColor: '#E5E5E5',
	},
	selectedItem: {
		backgroundColor: '#ED1F24',
	},
	pickerText: {
		fontSize: 16,
		color: '#333',
		textAlign: 'center',
	},
	selectedText: {
		color: '#FFFFFF',
		fontWeight: '600',
	},
});

export default DatePicker;